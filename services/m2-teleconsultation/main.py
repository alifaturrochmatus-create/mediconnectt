import os
import uuid
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, String, DateTime, Text
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@db:5432/mediconnect_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class ConsultationRoom(Base):
    __tablename__ = "consultation_rooms"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    patient_username = Column(String, nullable=False)
    dokter_username = Column(String, nullable=False)
    topic = Column(String, nullable=True)
    specialization = Column(String, nullable=True)
    status = Column(String, default="active")
    waktu_mulai = Column(DateTime, default=datetime.utcnow)
    waktu_selesai = Column(DateTime, nullable=True)

class ConsultationMessage(Base):
    __tablename__ = "consultation_messages"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    room_id = Column(String, nullable=False)
    sender_username = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="M2 Teleconsultation Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class BuatRoomRequest(BaseModel):
    patient_username: str
    dokter_username: str
    topic: Optional[str] = "Konsultasi Umum"
    specialization: Optional[str] = None

class PesanRequest(BaseModel):
    room_id: str
    sender_username: str
    message: str

@app.get("/")
def root():
    return {"service": "M2 Teleconsultation", "status": "running"}

@app.get("/health")
def health():
    db = SessionLocal()
    try:
        total = db.query(ConsultationRoom).count()
        return {"service": "m2-teleconsultation", "status": "healthy", "total_rooms": total}
    finally:
        db.close()

@app.post("/konsultasi/buat-room", status_code=201)
def buat_room(body: BuatRoomRequest):
    db = SessionLocal()
    try:
        room = ConsultationRoom(
            id=str(uuid.uuid4()),
            patient_username=body.patient_username,
            dokter_username=body.dokter_username,
            topic=body.topic,
            specialization=body.specialization,
            status="active",
            waktu_mulai=datetime.utcnow(),
        )
        db.add(room)
        db.commit()
        db.refresh(room)
        return {
            "id": room.id,
            "patient_username": room.patient_username,
            "dokter_username": room.dokter_username,
            "topic": room.topic,
            "specialization": room.specialization,
            "status": room.status,
            "waktu_mulai": room.waktu_mulai.isoformat(),
        }
    finally:
        db.close()

@app.post("/konsultasi/kirim-pesan")
def kirim_pesan(body: PesanRequest):
    db = SessionLocal()
    try:
        room = db.query(ConsultationRoom).filter(ConsultationRoom.id == body.room_id).first()
        if not room:
            raise HTTPException(status_code=404, detail="Room tidak ditemukan")
        msg = ConsultationMessage(
            id=str(uuid.uuid4()),
            room_id=body.room_id,
            sender_username=body.sender_username,
            message=body.message,
            timestamp=datetime.utcnow(),
        )
        db.add(msg)
        db.commit()
        return {"status": "sent", "timestamp": msg.timestamp.isoformat()}
    finally:
        db.close()

@app.get("/konsultasi/{room_id}/riwayat")
def riwayat_pesan(room_id: str):
    db = SessionLocal()
    try:
        messages = db.query(ConsultationMessage).filter(
            ConsultationMessage.room_id == room_id
        ).order_by(ConsultationMessage.timestamp.asc()).all()
        return [
            {
                "id": m.id,
                "room_id": m.room_id,
                "sender_username": m.sender_username,
                "message": m.message,
                "timestamp": m.timestamp.isoformat(),
            }
            for m in messages
        ]
    finally:
        db.close()

@app.get("/konsultasi/dokter/{dokter_username}")
def get_rooms_by_dokter(dokter_username: str):
    db = SessionLocal()
    try:
        rooms = db.query(ConsultationRoom).filter(
            ConsultationRoom.dokter_username == dokter_username
        ).order_by(ConsultationRoom.waktu_mulai.desc()).all()
        return [
            {
                "id": r.id,
                "patient_username": r.patient_username,
                "dokter_username": r.dokter_username,
                "topic": r.topic,
                "specialization": r.specialization,
                "status": r.status,
                "waktu_mulai": r.waktu_mulai.isoformat(),
            }
            for r in rooms
        ]
    finally:
        db.close()

@app.get("/konsultasi/pasien/{patient_username}")
def get_rooms_by_pasien(patient_username: str):
    db = SessionLocal()
    try:
        rooms = db.query(ConsultationRoom).filter(
            ConsultationRoom.patient_username == patient_username
        ).order_by(ConsultationRoom.waktu_mulai.desc()).all()
        return [
            {
                "id": r.id,
                "patient_username": r.patient_username,
                "dokter_username": r.dokter_username,
                "topic": r.topic,
                "specialization": r.specialization,
                "status": r.status,
                "waktu_mulai": r.waktu_mulai.isoformat(),
            }
            for r in rooms
        ]
    finally:
        db.close()

@app.put("/konsultasi/{room_id}/tutup")
def tutup_room(room_id: str):
    db = SessionLocal()
    try:
        room = db.query(ConsultationRoom).filter(ConsultationRoom.id == room_id).first()
        if not room:
            raise HTTPException(status_code=404, detail="Room tidak ditemukan")
        room.status = "closed"
        room.waktu_selesai = datetime.utcnow()
        db.commit()
        return {"status": "closed", "room_id": room_id}
    finally:
        db.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
