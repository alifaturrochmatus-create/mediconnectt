import os
import hashlib
import base64
import uuid
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, String, DateTime, text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import declarative_base, sessionmaker
from cryptography.fernet import Fernet

# ---------------------------------------------------------------------------
# Encryption setup (AES-256 via Fernet)
# ---------------------------------------------------------------------------
_raw_key = hashlib.sha256(b"mediconnect-aes-key-2024").digest()
_fernet_key = base64.urlsafe_b64encode(_raw_key)
fernet = Fernet(_fernet_key)


def encrypt(value: str) -> str:
    return fernet.encrypt(value.encode()).decode()


def decrypt(value: str) -> str:
    return fernet.decrypt(value.encode()).decode()


# ---------------------------------------------------------------------------
# Database setup
# ---------------------------------------------------------------------------
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg2://mediconnect:mediconnect123@db:5432/mediconnect_db",
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class RekamMedis(Base):
    __tablename__ = "rekam_medis"

    id = Column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    patient_username = Column(String, nullable=False)
    dokter_username = Column(String, nullable=False)
    diagnosis_icd10 = Column(String, nullable=False)   # stored encrypted
    alergi = Column(String, nullable=False)             # stored encrypted
    tindakan = Column(String, nullable=False)           # stored encrypted
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)


Base.metadata.create_all(bind=engine)

# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------
app = FastAPI(title="M1 Medical Record Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------
class RekamMedisCreate(BaseModel):
    patient_username: str
    dokter_username: str
    diagnosis_icd10: str
    alergi: str
    tindakan: str


# ---------------------------------------------------------------------------
# FHIR helper
# ---------------------------------------------------------------------------
def build_fhir(record: RekamMedis, diagnosis: str, tindakan: str) -> dict:
    return {
        "resourceType": "Observation",
        "status": "final",
        "code": {
            "coding": [
                {
                    "system": "http://hl7.org/fhir/sid/icd-10",
                    "code": diagnosis,
                    "display": "ICD-10 Diagnosis",
                }
            ]
        },
        "subject": {"reference": f"Patient/{record.patient_username}"},
        "performer": [{"reference": f"Practitioner/{record.dokter_username}"}],
        "valueString": tindakan,
    }


def record_to_response(record: RekamMedis) -> dict:
    diagnosis = decrypt(record.diagnosis_icd10)
    alergi = decrypt(record.alergi)
    tindakan = decrypt(record.tindakan)
    return {
        "id": str(record.id),
        "patient_username": record.patient_username,
        "dokter_username": record.dokter_username,
        "diagnosis_icd10": diagnosis,
        "alergi": alergi,
        "tindakan": tindakan,
        "timestamp": record.timestamp.isoformat(),
        "fhir_resource": build_fhir(record, diagnosis, tindakan),
    }


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/")
def root():
    return {"service": "M1 Medical Record", "status": "running"}


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "m1-medical-record",
        "encryption": "AES-256-Fernet",
    }


@app.post("/rekam-medis", status_code=201)
def create_rekam_medis(payload: RekamMedisCreate):
    db = SessionLocal()
    try:
        record = RekamMedis(
            id=uuid.uuid4(),
            patient_username=payload.patient_username,
            dokter_username=payload.dokter_username,
            diagnosis_icd10=encrypt(payload.diagnosis_icd10),
            alergi=encrypt(payload.alergi),
            tindakan=encrypt(payload.tindakan),
            timestamp=datetime.utcnow(),
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record_to_response(record)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(exc))
    finally:
        db.close()


@app.get("/rekam-medis/{patient_username}")
def get_rekam_medis(patient_username: str):
    db = SessionLocal()
    try:
        records = (
            db.query(RekamMedis)
            .filter(RekamMedis.patient_username == patient_username)
            .order_by(RekamMedis.timestamp.desc())
            .all()
        )
        if not records:
            raise HTTPException(
                status_code=404,
                detail=f"No medical records found for patient '{patient_username}'",
            )
        return [record_to_response(r) for r in records]
    finally:
        db.close()


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=False)
