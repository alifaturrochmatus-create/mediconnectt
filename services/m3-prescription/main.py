from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, String, DateTime, Text, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
from typing import Optional, List
import uuid

app = FastAPI(title='MediConnect - E-Prescription M3', version='1.0.0')

import os
DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@localhost:5432/mediconnect_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class PrescriptionDB(Base):
    __tablename__ = 'prescriptions'
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    dokter_username = Column(String, nullable=False)
    patient_username = Column(String, nullable=False)
    nama_obat = Column(String, nullable=False)
    dosis = Column(String, nullable=False)
    frekuensi = Column(String, nullable=False)
    durasi_hari = Column(Integer, nullable=False)
    catatan = Column(Text, default='')
    status = Column(String, default='menunggu')
    created_at = Column(DateTime, default=datetime.utcnow)
    dispensed_at = Column(DateTime, nullable=True)

Base.metadata.create_all(bind=engine)

class ResepCreate(BaseModel):
    dokter_username: str
    patient_username: str
    nama_obat: str
    dosis: str
    frekuensi: str
    durasi_hari: int
    catatan: Optional[str] = ''

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get('/')
def root():
    return {'message': 'MediConnect E-Prescription Service running!', 'status': 'OK'}

@app.post('/resep')
def buat_resep(data: ResepCreate, db: Session = Depends(get_db)):
    resep = PrescriptionDB(
        dokter_username=data.dokter_username,
        patient_username=data.patient_username,
        nama_obat=data.nama_obat,
        dosis=data.dosis,
        frekuensi=data.frekuensi,
        durasi_hari=data.durasi_hari,
        catatan=data.catatan
    )
    db.add(resep)
    db.commit()
    db.refresh(resep)
    return {'message': 'Resep digital berhasil dibuat!', 'resep_id': resep.id, 'status': resep.status}

@app.get('/resep/pasien/{patient_username}')
def get_resep_pasien(patient_username: str, db: Session = Depends(get_db)):
    resep_list = db.query(PrescriptionDB).filter(
        PrescriptionDB.patient_username == patient_username
    ).all()
    if not resep_list:
        raise HTTPException(status_code=404, detail='Resep tidak ditemukan!')
    return {'patient': patient_username, 'total': len(resep_list), 'resep': [
        {'id': r.id, 'obat': r.nama_obat, 'dosis': r.dosis,
         'frekuensi': r.frekuensi, 'durasi': r.durasi_hari,
         'status': r.status, 'tanggal': str(r.created_at)}
        for r in resep_list
    ]}

@app.put('/resep/{resep_id}/dispense')
def dispense_resep(resep_id: str, db: Session = Depends(get_db)):
    resep = db.query(PrescriptionDB).filter(PrescriptionDB.id == resep_id).first()
    if not resep:
        raise HTTPException(status_code=404, detail='Resep tidak ditemukan!')
    if resep.status == 'selesai':
        raise HTTPException(status_code=400, detail='Resep sudah diserahkan!')
    resep.status = 'selesai'
    resep.dispensed_at = datetime.utcnow()
    db.commit()
    return {'message': f'Obat {resep.nama_obat} berhasil diserahkan ke {resep.patient_username}!', 'waktu': str(resep.dispensed_at)}

@app.get('/health')
def health(db: Session = Depends(get_db)):
    return {'service': 'm3-prescription', 'status': 'healthy',
            'total_resep': db.query(PrescriptionDB).count()}