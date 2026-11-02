from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional

app = FastAPI(title="MediConnect - Auth Service", version="1.0.0")

# Konfigurasi keamanan
SECRET_KEY = "mediconnect-secret-key-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Database sementara (nanti diganti PostgreSQL)
users_db = {}

# Model data
class UserRegister(BaseModel):
    username: str
    password: str
    role: str  # dokter, pasien, farmasi, admin

class Token(BaseModel):
    access_token: str
    token_type: str

# Fungsi bantu
def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)

def create_token(data: dict):
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    data.update({"exp": expire})
    return jwt.encode(data, SECRET_KEY, algorithm=ALGORITHM)

# Endpoint
@app.get("/")
def root():
    return {"message": "MediConnect Auth Service is running!", "status": "OK"}

@app.post("/register")
def register(user: UserRegister):
    if user.username in users_db:
        raise HTTPException(status_code=400, detail="Username sudah ada!")
    if user.role not in ["dokter", "pasien", "farmasi", "admin"]:
        raise HTTPException(status_code=400, detail="Role tidak valid!")
    users_db[user.username] = {
        "username": user.username,
        "password": hash_password(user.password),
        "role": user.role
    }
    return {"message": f"User {user.username} berhasil didaftarkan sebagai {user.role}!"}

@app.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends()):
    user = users_db.get(form.username)
    if not user or not verify_password(form.password, user["password"]):
        raise HTTPException(status_code=401, detail="Username atau password salah!")
    token = create_token({"sub": user["username"], "role": user["role"]})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/health")
def health():
    return {"service": "m4-auth-security", "status": "healthy", "users_count": len(users_db)}
