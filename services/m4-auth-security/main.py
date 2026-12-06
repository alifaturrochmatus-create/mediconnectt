import os
import uuid
import random
from datetime import datetime, timedelta
from typing import Optional, List

from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, String, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from jose import JWTError, jwt
import bcrypt

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@db:5432/mediconnect_db")
SECRET_KEY = "mediconnect-secret-key-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Spesialisasi dokter standar Kemenkes
SPESIALISASI_KEMENKES = [
    "Dokter Umum",
    "Spesialis Penyakit Dalam (Internist)",
    "Spesialis Jantung & Pembuluh Darah",
    "Spesialis Anak (Pediatri)",
    "Spesialis Kandungan & Kebidanan (Obgyn)",
    "Spesialis Bedah Umum",
    "Spesialis Bedah Ortopedi & Traumatologi",
    "Spesialis Saraf (Neurologi)",
    "Spesialis Mata (Oftalmologi)",
    "Spesialis THT-KL",
    "Spesialis Kulit & Kelamin (Dermatologi)",
    "Spesialis Jiwa (Psikiatri)",
    "Spesialis Radiologi",
    "Spesialis Paru (Pulmonologi)",
    "Spesialis Urologi",
    "Spesialis Gizi Klinik",
]

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False)
    specialization = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String, nullable=False)
    action = Column(String, nullable=False)
    endpoint = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    ip_address = Column(String, nullable=True)

Base.metadata.create_all(bind=engine)

otp_store = {}

app = FastAPI(title="M4 Auth Security Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def log_audit(db: Session, username: str, action: str, endpoint: str, ip_address: str = None):
    entry = AuditLog(
        id=str(uuid.uuid4()),
        username=username,
        action=action,
        endpoint=endpoint,
        timestamp=datetime.utcnow(),
        ip_address=ip_address,
    )
    db.add(entry)
    db.commit()

class RegisterRequest(BaseModel):
    username: str
    password: str
    role: str
    specialization: Optional[str] = None

class VerifyOTPRequest(BaseModel):
    username: str
    otp: str

@app.get("/")
def root():
    return {"service": "M4 Auth Security", "status": "running"}

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "m4-auth-security",
        "features": ["JWT", "bcrypt", "OTP", "AuditTrail", "DokterSpesialisasi"]
    }

@app.post("/register")
def register(body: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == body.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username sudah terdaftar")
    user = User(
        id=str(uuid.uuid4()),
        username=body.username,
        hashed_password=hash_password(body.password),
        role=body.role,
        specialization=body.specialization if body.role == "dokter" else None,
        created_at=datetime.utcnow(),
    )
    db.add(user)
    db.commit()
    log_audit(db, body.username, "register", "/register", request.client.host if request.client else None)
    return {"message": f"User '{body.username}' berhasil didaftarkan", "role": body.role, "specialization": body.specialization}

@app.post("/login")
def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Username atau password salah")
    otp = str(random.randint(100000, 999999))
    otp_store[user.username] = {
        "otp": otp,
        "expires_at": datetime.utcnow() + timedelta(minutes=5),
    }
    log_audit(db, user.username, "login_otp_sent", "/login", request.client.host if request.client else None)
    print(f"[OTP] User: {user.username} | OTP: {otp}", flush=True)
    return {
        "otp_required": True,
        "temp_username": user.username,
        "otp_token": user.username,
        "message": "OTP telah dikirim",
        "otp_preview": otp,
    }

@app.post("/verify-otp")
def verify_otp(body: VerifyOTPRequest, request: Request, db: Session = Depends(get_db)):
    record = otp_store.get(body.username)
    if not record:
        raise HTTPException(status_code=400, detail="OTP tidak ditemukan. Silakan login ulang.")
    if datetime.utcnow() > record["expires_at"]:
        del otp_store[body.username]
        raise HTTPException(status_code=400, detail="OTP kadaluarsa. Silakan login ulang.")
    if body.otp != record["otp"]:
        raise HTTPException(status_code=400, detail="OTP salah.")
    del otp_store[body.username]
    user = db.query(User).filter(User.username == body.username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User tidak ditemukan.")
    access_token = create_access_token({"sub": user.username, "role": user.role})
    log_audit(db, user.username, "login_success", "/verify-otp", request.client.host if request.client else None)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "username": user.username,
        "specialization": user.specialization,
    }

@app.get("/dokter")
def get_dokter_list(specialization: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(User).filter(User.role == "dokter")
    if specialization:
        query = query.filter(User.specialization == specialization)
    doctors = query.all()
    return [
        {
            "username": d.username,
            "specialization": d.specialization or "Dokter Umum",
        }
        for d in doctors
    ]

@app.get("/spesialisasi")
def get_spesialisasi():
    return {"spesialisasi": SPESIALISASI_KEMENKES}

@app.get("/audit-logs")
def get_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(50).all()
    return [
        {
            "id": l.id,
            "username": l.username,
            "action": l.action,
            "endpoint": l.endpoint,
            "timestamp": l.timestamp.isoformat(),
            "ip_address": l.ip_address,
        }
        for l in logs
    ]



# === ADMIN USER MANAGEMENT ENDPOINTS ===
from pydantic import BaseModel as _AdminBaseModel
from typing import Optional as _Opt

class _UserAdminUpdate(_AdminBaseModel):
    role: _Opt[str] = None
    specialization: _Opt[str] = None

@app.get("/users")
def list_all_users():
    db = SessionLocal()
    try:
        users = db.query(User).all()
        return [
            {
                "id": str(getattr(u, "id", u.username)),
                "username": u.username,
                "role": u.role,
                "specialization": getattr(u, "specialization", None),
            }
            for u in users
        ]
    finally:
        db.close()

@app.put("/users/{username}")
def update_user_admin(username: str, body: _UserAdminUpdate):
    db = SessionLocal()
    try:
        u = db.query(User).filter(User.username == username).first()
        if not u:
            raise HTTPException(status_code=404, detail="User tidak ditemukan")
        if body.role is not None:
            u.role = body.role
        if body.specialization is not None and hasattr(u, "specialization"):
            u.specialization = body.specialization
        db.commit()
        return {"message": f"User {username} berhasil diperbarui"}
    finally:
        db.close()

@app.delete("/users/{username}")
def delete_user_admin(username: str):
    db = SessionLocal()
    try:
        u = db.query(User).filter(User.username == username).first()
        if not u:
            raise HTTPException(status_code=404, detail="User tidak ditemukan")
        db.delete(u)
        db.commit()
        return {"message": f"User {username} berhasil dihapus"}
    finally:
        db.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
