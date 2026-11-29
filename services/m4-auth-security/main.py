import os
import uuid
import random
from datetime import datetime, timedelta
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, String, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from jose import JWTError, jwt
import bcrypt

# --- Config ---
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@db:5432/mediconnect_db")
SECRET_KEY = "mediconnect-secret-key-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# --- DB Setup ---
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False)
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

# --- In-memory OTP store ---
otp_store = {}

# --- FastAPI App ---
app = FastAPI(title="M4 Auth Security Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Dependency ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Helpers ---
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

# --- Schemas ---
class RegisterRequest(BaseModel):
    username: str
    password: str
    role: str

class VerifyOTPRequest(BaseModel):
    username: str
    otp: str

# --- Endpoints ---
@app.get("/")
def root():
    return {"service": "M4 Auth Security", "status": "running"}

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "m4-auth-security",
        "features": ["JWT", "bcrypt", "OTP", "AuditTrail"]
    }

@app.post("/register")
def register(body: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == body.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")
    user = User(
        id=str(uuid.uuid4()),
        username=body.username,
        hashed_password=hash_password(body.password),
        role=body.role,
        created_at=datetime.utcnow(),
    )
    db.add(user)
    db.commit()
    log_audit(db, body.username, "register", "/register", request.client.host if request.client else None)
    return {"message": f"User '{body.username}' registered successfully", "role": body.role}

@app.post("/login")
def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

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
        "message": "OTP sent. Check logs: docker compose logs m4-auth",
        "otp_preview": otp,
    }

@app.post("/verify-otp")
def verify_otp(body: VerifyOTPRequest, request: Request, db: Session = Depends(get_db)):
    record = otp_store.get(body.username)
    if not record:
        raise HTTPException(status_code=400, detail="No OTP found for this user. Please login again.")
    if datetime.utcnow() > record["expires_at"]:
        del otp_store[body.username]
        raise HTTPException(status_code=400, detail="OTP expired. Please login again.")
    if body.otp != record["otp"]:
        raise HTTPException(status_code=400, detail="Invalid OTP.")

    del otp_store[body.username]

    user = db.query(User).filter(User.username == body.username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    access_token = create_access_token({"sub": user.username, "role": user.role})
    log_audit(db, user.username, "login_success", "/verify-otp", request.client.host if request.client else None)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "username": user.username,
    }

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
