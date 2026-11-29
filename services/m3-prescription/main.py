import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, String, Integer, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from datetime import datetime
import uuid

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@localhost:5432/mediconnect_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

app = FastAPI(title="MediConnect - E-Prescription Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

class Prescription(Base):
    __tablename__ = "prescriptions"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    patient_username = Column(String, nullable=False)
    dokter_username = Column(String, nullable=False)
    nama_obat = Column(String, nullable=False)
    dosis = Column(String, nullable=False)
    frekuensi = Column(String, nullable=False)
    durasi_hari = Column(Integer, nullable=False)
    catatan = Column(Text, default="")
    status = Column(String, default="menunggu")
    waktu = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ResepRequest(BaseModel):
    patient_username: str
    dokter_username: str
    nama_obat: str
    dosis: str
    frekuensi: str
    durasi_hari: int
    catatan: str = ""

@app.get("/")
def root():
    return {"service": "M3 E-Prescription", "status": "aktif"}

@app.post("/resep")
def buat_resep(req: ResepRequest, db: Session = Depends(get_db)):
    resep = Prescription(
        id=str(uuid.uuid4()),
        patient_username=req.patient_username,
        dokter_username=req.dokter_username,
        nama_obat=req.nama_obat,
        dosis=req.dosis,
        frekuensi=req.frekuensi,
        durasi_hari=req.durasi_hari,
        catatan=req.catatan
    )
    db.add(resep)
    db.commit()
    return {"message": "Resep digital berhasil dibuat!", "resep_id": resep.id, "status": resep.status}

@app.get("/resep/{patient_username}")
def get_resep(patient_username: str, db: Session = Depends(get_db)):
    reseps = db.query(Prescription).filter(Prescription.patient_username == patient_username).all()
    return [{"id": r.id, "patient_username": r.patient_username, "dokter_username": r.dokter_username,
             "nama_obat": r.nama_obat, "dosis": r.dosis, "frekuensi": r.frekuensi,
             "durasi_hari": r.durasi_hari, "catatan": r.catatan, "status": r.status,
             "waktu": str(r.waktu)} for r in reseps]

@app.put("/resep/{resep_id}/dispense")
def dispense_resep(resep_id: str, db: Session = Depends(get_db)):
    resep = db.query(Prescription).filter(Prescription.id == resep_id).first()
    if not resep:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    resep.status = "diserahkan"
    db.commit()
    return {"message": f"Obat {resep.nama_obat} berhasil diserahkan ke pasien!", "waktu": str(datetime.utcnow())}

@app.get("/health")
def health(db: Session = Depends(get_db)):
    return {"service": "m3-prescription", "status": "healthy", "total_resep": db.query(Prescription).count()}
