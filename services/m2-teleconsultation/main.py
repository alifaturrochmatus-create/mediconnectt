import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, String, Text, DateTime, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from datetime import datetime
import uuid

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@localhost:5432/mediconnect_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

app = FastAPI(title="MediConnect - Teleconsultation", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

class ConsultationRoom(Base):
    __tablename__ = "consultation_rooms"
    id = Column(String, primary_key=True)
    patient_username = Column(String, nullable=False)
    doctor_username = Column(String, nullable=False)
    status = Column(String, default="aktif")
    waktu_mulai = Column(DateTime, default=datetime.utcnow)
    waktu_selesai = Column(DateTime, nullable=True)
    durasi_menit = Column(Integer, nullable=True)

class ConsultationMessage(Base):
    __tablename__ = "consultation_messages"
    id = Column(String, primary_key=True)
    room_id = Column(String, nullable=False)
    sender = Column(String, nullable=False)
    pesan = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class BuatRoomRequest(BaseModel):
    patient_username: str
    doctor_username: str

class PesanRequest(BaseModel):
    room_id: str
    sender: str
    pesan: str

@app.get("/")
def root():
    return {"service": "M2 Teleconsultation", "status": "aktif"}

@app.post("/konsultasi/buat-room")
def buat_room(req: BuatRoomRequest, db: Session = Depends(get_db)):
    room = ConsultationRoom(id=str(uuid.uuid4()), patient_username=req.patient_username, doctor_username=req.doctor_username)
    db.add(room)
    db.commit()
    return {"message": "Room konsultasi dibuat!", "room_id": room.id, "status": room.status}

@app.post("/konsultasi/kirim-pesan")
def kirim_pesan(req: PesanRequest, db: Session = Depends(get_db)):
    room = db.query(ConsultationRoom).filter(ConsultationRoom.id == req.room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room tidak ditemukan")
    msg = ConsultationMessage(id=str(uuid.uuid4()), room_id=req.room_id, sender=req.sender, pesan=req.pesan)
    db.add(msg)
    db.commit()
    return {"message": "Pesan terkirim!", "timestamp": str(msg.timestamp)}

@app.get("/konsultasi/{room_id}/riwayat")
def riwayat(room_id: str, db: Session = Depends(get_db)):
    msgs = db.query(ConsultationMessage).filter(ConsultationMessage.room_id == room_id).all()
    return [{"id": m.id, "sender": m.sender, "pesan": m.pesan, "timestamp": str(m.timestamp)} for m in msgs]

@app.get("/konsultasi/dokter/{doctor_username}")
def rooms_dokter(doctor_username: str, db: Session = Depends(get_db)):
    rooms = db.query(ConsultationRoom).filter(ConsultationRoom.doctor_username == doctor_username).all()
    return [{"id": r.id, "patient_username": r.patient_username, "doctor_username": r.doctor_username,
             "status": r.status, "waktu_mulai": str(r.waktu_mulai)} for r in rooms]

@app.put("/konsultasi/{room_id}/tutup")
def tutup_room(room_id: str, db: Session = Depends(get_db)):
    room = db.query(ConsultationRoom).filter(ConsultationRoom.id == room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room tidak ditemukan")
    room.status = "selesai"
    room.waktu_selesai = datetime.utcnow()
    if room.waktu_mulai:
        delta = room.waktu_selesai - room.waktu_mulai
        room.durasi_menit = int(delta.total_seconds() / 60)
    db.commit()
    return {"message": "Konsultasi selesai!", "durasi_menit": room.durasi_menit}

@app.get("/health")
def health(db: Session = Depends(get_db)):
    return {"service": "m2-teleconsultation", "status": "healthy", "total_rooms": db.query(ConsultationRoom).count()}
