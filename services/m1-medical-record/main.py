from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
from typing import Optional
import uuid

app = FastAPI(title='MediConnect - E-Medical Record M1', version='1.0.0')

import os
DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@localhost:5432/mediconnect_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class MedicalRecordDB(Base):
    __tablename__ = 'medical_records'
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    patient_username = Column(String, nullable=False)
    dokter_username = Column(String, nullable=False)
    diagnosis_icd10 = Column(String, nullable=False)
    diagnosis_deskripsi = Column(Text)
    alergi = Column(Text, default='Tidak ada')
    tindakan = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

class RMECreate(BaseModel):
    patient_username: str
    dokter_username: str
    diagnosis_icd10: str
    diagnosis_deskripsi: Optional[str] = ''
    alergi: Optional[str] = 'Tidak ada'
    tindakan: Optional[str] = ''

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get('/')
def root():
    return {'message': 'E-Medical Record Service running!', 'status': 'OK'}

@app.post('/rekam-medis')
def buat_rekam_medis(data: RMECreate, db: Session = Depends(get_db)):
    rme = MedicalRecordDB(
        patient_username=data.patient_username,
        dokter_username=data.dokter_username,
        diagnosis_icd10=data.diagnosis_icd10,
        diagnosis_deskripsi=data.diagnosis_deskripsi,
        alergi=data.alergi,
        tindakan=data.tindakan
    )
    db.add(rme)
    db.commit()
    db.refresh(rme)
    return {'message': 'Rekam medis berhasil dibuat!', 'id': rme.id}

@app.get('/rekam-medis/{patient_username}')
def get_rekam_medis(patient_username: str, db: Session = Depends(get_db)):
    records = db.query(MedicalRecordDB).filter(
        MedicalRecordDB.patient_username == patient_username
    ).all()
    if not records:
        raise HTTPException(status_code=404, detail='Rekam medis tidak ditemukan!')
    return {'patient': patient_username, 'total': len(records), 'data': [
        {'id': r.id, 'icd10': r.diagnosis_icd10, 'diagnosis': r.diagnosis_deskripsi,
         'alergi': r.alergi, 'tindakan': r.tindakan, 'tanggal': str(r.created_at)}
        for r in records
    ]}

@app.get('/health')
def health(db: Session = Depends(get_db)):
    total = db.query(MedicalRecordDB).count()
    return {'service': 'm1-medical-record', 'status': 'healthy', 'total': total}