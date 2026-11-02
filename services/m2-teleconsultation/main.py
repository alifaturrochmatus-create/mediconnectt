from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
from typing import Optional, List
import uuid

app = FastAPI(title='MediConnect - Teleconsultation M2', version='1.0.0')

import os
DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@localhost:5432/mediconnect_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class ConsultationRoom(Base):
    __tablename__ = 'consultation_rooms'
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    dokter_username = Column(String, nullable=False)
    patient_username = Column(String, nullable=False)
    status = Column(String, default='active')
    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)

class ConsultationMessage(Base):
    __tablename__ = 'consultation_messages'
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    room_id = Column(String, nullable=False)
    sender = Column(String, nullable=False)
    pesan = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

class BuatRoom(BaseModel):
    dokter_username: str
    patient_username: str

class KirimPesan(BaseModel):
    room_id: str
    sender: str
    pesan: str

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get('/')
def root():
    return {'message': 'MediConnect Teleconsultation Service running!', 'status': 'OK'}

@app.post('/konsultasi/buat-room')
def buat_room(data: BuatRoom, db: Session = Depends(get_db)):
    room = ConsultationRoom(
        dokter_username=data.dokter_username,
        patient_username=data.patient_username
    )
    db.add(room)
    db.commit()
    db.refresh(room)
    return {'message': 'Room konsultasi dibuat!', 'room_id': room.id, 'started_at': str(room.started_at)}

@app.post('/konsultasi/kirim-pesan')
def kirim_pesan(data: KirimPesan, db: Session = Depends(get_db)):
    room = db.query(ConsultationRoom).filter(ConsultationRoom.id == data.room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail='Room tidak ditemukan!')
    if room.status != 'active':
        raise HTTPException(status_code=400, detail='Room sudah ditutup!')
    msg = ConsultationMessage(room_id=data.room_id, sender=data.sender, pesan=data.pesan)
    db.add(msg)
    db.commit()
    return {'message': 'Pesan terkirim!', 'sent_at': str(msg.sent_at)}

@app.get('/konsultasi/{room_id}/riwayat')
def riwayat_chat(room_id: str, db: Session = Depends(get_db)):
    messages = db.query(ConsultationMessage).filter(ConsultationMessage.room_id == room_id).all()
    return {'room_id': room_id, 'total_pesan': len(messages), 'riwayat': [
        {'sender': m.sender, 'pesan': m.pesan, 'waktu': str(m.sent_at)} for m in messages
    ]}

@app.put('/konsultasi/{room_id}/tutup')
def tutup_room(room_id: str, db: Session = Depends(get_db)):
    room = db.query(ConsultationRoom).filter(ConsultationRoom.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail='Room tidak ditemukan!')
    room.status = 'ended'
    room.ended_at = datetime.utcnow()
    db.commit()
    durasi = (room.ended_at - room.started_at).seconds // 60
    return {'message': 'Konsultasi selesai!', 'durasi_menit': durasi}

@app.get('/health')
def health(db: Session = Depends(get_db)):
    return {'service': 'm2-teleconsultation', 'status': 'healthy',
            'total_rooms': db.query(ConsultationRoom).count()}