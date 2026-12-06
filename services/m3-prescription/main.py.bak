import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, String, Integer, Text, DateTime, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date
import uuid

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql+psycopg2://mediconnect:mediconnect123@localhost:5432/mediconnect_db")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

app = FastAPI(title="MediConnect - E-Prescription & Pharmacy Service", version="1.4.0")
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
    aturan_makan = Column(String, default="Sesudah makan")
    grup_resep = Column(String, default="")
    catatan = Column(Text, default="")
    status = Column(String, default="masuk")  # masuk -> diracik -> diterima
    waktu = Column(DateTime, default=datetime.utcnow)

class MedicineStock(Base):
    __tablename__ = "medicine_stocks"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    jenis_obat = Column(String, nullable=False)   # Golongan obat / kelompok diagnosa
    nama_obat = Column(String, nullable=False)    # Nama obat + dosis + sediaan
    stok = Column(Integer, default=0)
    satuan = Column(String, default="strip")      # strip | botol | pil
    expired_date = Column(String, default="2027-12-31")  # YYYY-MM-DD
    updated_at = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

with engine.connect() as conn:
    conn.execute(text("ALTER TABLE medicine_stocks ADD COLUMN IF NOT EXISTS expired_date VARCHAR DEFAULT '2027-12-31'"))
    conn.execute(text("ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS aturan_makan VARCHAR DEFAULT 'Sesudah makan'"))
    conn.execute(text("ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS grup_resep VARCHAR DEFAULT ''"))
    conn.commit()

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
    aturan_makan: str = "Sesudah makan"
    grup_resep: str = ""
    catatan: str = ""

class ResepUpdate(BaseModel):
    nama_obat: Optional[str] = None
    dosis: Optional[str] = None
    frekuensi: Optional[str] = None
    durasi_hari: Optional[int] = None
    aturan_makan: Optional[str] = None
    catatan: Optional[str] = None
    status: Optional[str] = None

ALLOWED_STATUS = ["masuk", "diracik", "disiapkan", "diterima"]
ALLOWED_SATUAN = ["strip", "botol", "pil"]

class StatusUpdate(BaseModel):
    status: str

class MedicineCreate(BaseModel):
    jenis_obat: str
    nama_obat: str
    stok: int = 0
    satuan: str = "strip"
    expired_date: str = "2027-12-31"

class MedicineUpdate(BaseModel):
    jenis_obat: Optional[str] = None
    nama_obat: Optional[str] = None
    stok: Optional[int] = None
    satuan: Optional[str] = None
    expired_date: Optional[str] = None

def serialize_resep(r: Prescription):
    return {
        "id": r.id,
        "patient_username": r.patient_username,
        "dokter_username": r.dokter_username,
        "nama_obat": r.nama_obat,
        "dosis": r.dosis,
        "frekuensi": r.frekuensi,
        "durasi_hari": r.durasi_hari,
        "aturan_makan": r.aturan_makan or "Sesudah makan",
        "grup_resep": r.grup_resep or "",
        "catatan": r.catatan,
        "status": r.status,
        "waktu": str(r.waktu),
    }

def days_until_expired(exp_str: str) -> int:
    try:
        exp = datetime.strptime((exp_str or "2099-12-31")[:10], "%Y-%m-%d").date()
        return (exp - date.today()).days
    except Exception:
        return 9999

def serialize_obat(m: MedicineStock, is_fefo_first: bool = False):
    sisa_hari = days_until_expired(m.expired_date)
    return {
        "id": m.id,
        "jenis_obat": m.jenis_obat,
        "nama_obat": m.nama_obat,
        "stok": m.stok,
        "satuan": m.satuan,
        "expired_date": m.expired_date or "2027-12-31",
        "sisa_hari_expired": sisa_hari,
        "prioritas_keluar": is_fefo_first and (m.stok or 0) > 0,
        "updated_at": str(m.updated_at),
    }

@app.get("/")
def root():
    return {"service": "M3 E-Prescription & Pharmacy", "status": "aktif"}

@app.get("/resep")
def get_all_resep(status: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Prescription)
    if status:
        q = q.filter(Prescription.status == status)
    reseps = q.order_by(Prescription.waktu.desc()).all()
    return [serialize_resep(r) for r in reseps]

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
        aturan_makan=req.aturan_makan or "Sesudah makan",
        grup_resep=req.grup_resep or "",
        catatan=req.catatan,
        status="masuk",
    )
    db.add(resep)
    db.commit()
    return {"message": "Resep digital berhasil dibuat!", "resep_id": resep.id, "status": resep.status}

@app.get("/resep/{patient_username}")
def get_resep(patient_username: str, db: Session = Depends(get_db)):
    reseps = db.query(Prescription).filter(Prescription.patient_username == patient_username).order_by(Prescription.waktu.desc()).all()
    return [serialize_resep(r) for r in reseps]

@app.put("/resep/{resep_id}")
def update_resep(resep_id: str, body: ResepUpdate, db: Session = Depends(get_db)):
    resep = db.query(Prescription).filter(Prescription.id == resep_id).first()
    if not resep:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    if body.nama_obat is not None:
        resep.nama_obat = body.nama_obat
    if body.dosis is not None:
        resep.dosis = body.dosis
    if body.frekuensi is not None:
        resep.frekuensi = body.frekuensi
    if body.durasi_hari is not None:
        resep.durasi_hari = body.durasi_hari
    if body.aturan_makan is not None:
        resep.aturan_makan = body.aturan_makan
    if body.catatan is not None:
        resep.catatan = body.catatan
    if body.status is not None:
        if body.status not in ALLOWED_STATUS:
            raise HTTPException(status_code=400, detail="Status tidak valid")
        resep.status = body.status
    db.commit()
    db.refresh(resep)
    return {"message": "Resep berhasil diperbarui!", "resep": serialize_resep(resep)}

@app.put("/resep/{resep_id}/dispense")
def dispense_resep(resep_id: str, db: Session = Depends(get_db)):
    resep = db.query(Prescription).filter(Prescription.id == resep_id).first()
    if not resep:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    resep.status = "diterima"
    db.commit()
    return {"message": f"Obat {resep.nama_obat} berhasil diserahkan ke pasien!", "waktu": str(datetime.utcnow())}

@app.put("/resep/{resep_id}/status")
def update_status(resep_id: str, body: StatusUpdate, db: Session = Depends(get_db)):
    if body.status not in ALLOWED_STATUS:
        raise HTTPException(status_code=400, detail="Status tidak valid")
    resep = db.query(Prescription).filter(Prescription.id == resep_id).first()
    if not resep:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    resep.status = body.status
    db.commit()
    return {"message": "Status diperbarui", "resep_id": resep.id, "status": resep.status}

# === INVENTORI / STOK OBAT FARMASI (FEFO: First Expired, First Out) ===
@app.get("/obat")
def list_obat(jenis_obat: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(MedicineStock)
    if jenis_obat:
        q = q.filter(MedicineStock.jenis_obat == jenis_obat)
    items = q.order_by(MedicineStock.expired_date.asc(), MedicineStock.nama_obat.asc()).all()
    seen_groups = set()
    result = []
    for m in items:
        is_first = False
        if (m.stok or 0) > 0 and m.jenis_obat not in seen_groups:
            is_first = True
            seen_groups.add(m.jenis_obat)
        result.append(serialize_obat(m, is_fefo_first=is_first))
    return result

@app.post("/obat")
def tambah_obat(req: MedicineCreate, db: Session = Depends(get_db)):
    satuan = req.satuan.lower().strip()
    if satuan not in ALLOWED_SATUAN:
        raise HTTPException(status_code=400, detail="Satuan harus strip, botol, atau pil")
    obat = MedicineStock(
        id=str(uuid.uuid4()),
        jenis_obat=req.jenis_obat.strip(),
        nama_obat=req.nama_obat.strip(),
        stok=max(0, req.stok),
        satuan=satuan,
        expired_date=(req.expired_date or "2027-12-31")[:10],
        updated_at=datetime.utcnow(),
    )
    db.add(obat)
    db.commit()
    db.refresh(obat)
    return {"message": "Obat berhasil ditambahkan", "obat": serialize_obat(obat)}

@app.put("/obat/{obat_id}")
def edit_obat(obat_id: str, body: MedicineUpdate, db: Session = Depends(get_db)):
    obat = db.query(MedicineStock).filter(MedicineStock.id == obat_id).first()
    if not obat:
        raise HTTPException(status_code=404, detail="Obat tidak ditemukan")
    if body.jenis_obat is not None:
        obat.jenis_obat = body.jenis_obat.strip()
    if body.nama_obat is not None:
        obat.nama_obat = body.nama_obat.strip()
    if body.stok is not None:
        obat.stok = max(0, body.stok)
    if body.satuan is not None:
        satuan = body.satuan.lower().strip()
        if satuan not in ALLOWED_SATUAN:
            raise HTTPException(status_code=400, detail="Satuan harus strip, botol, atau pil")
        obat.satuan = satuan
    if body.expired_date is not None:
        obat.expired_date = body.expired_date[:10]
    obat.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(obat)
    return {"message": "Data obat diperbarui", "obat": serialize_obat(obat)}

@app.delete("/obat/{obat_id}")
def hapus_obat(obat_id: str, db: Session = Depends(get_db)):
    obat = db.query(MedicineStock).filter(MedicineStock.id == obat_id).first()
    if not obat:
        raise HTTPException(status_code=404, detail="Obat tidak ditemukan")
    db.delete(obat)
    db.commit()
    return {"message": "Obat berhasil dihapus"}

@app.get("/health")
def health(db: Session = Depends(get_db)):
    return {
        "service": "m3-prescription",
        "status": "healthy",
        "total_resep": db.query(Prescription).count(),
        "total_obat": db.query(MedicineStock).count(),
    }

# Seed Data Dosis & Sediaan Obat Standar (Fornas / ISO / MIMS):
# GIT 1-4, ANTIHIS 1-2, Semua Vitamin, Obat Darah Tinggi, Obat Gula, Obat Kolesterol
INITIAL_STOCK_DATA = [
    # === GIT 1: Antasida & Pelindung Mukosa ===
    ("GIT 1 (Antasida & Pelindung Mukosa)", "Antasida DOEN 200mg/200mg (Tablet Kunyah)", 50, "strip", "2027-02-15"),
    ("GIT 1 (Antasida & Pelindung Mukosa)", "Antasida DOEN Suspensi 60ml (Botol)", 20, "botol", "2027-04-20"),
    ("GIT 1 (Antasida & Pelindung Mukosa)", "Sucralfate 500mg/5ml Suspensi 100ml (Botol)", 18, "botol", "2027-03-10"),
    ("GIT 1 (Antasida & Pelindung Mukosa)", "Sucralfate 500mg (Tablet)", 30, "strip", "2027-08-15"),
    ("GIT 1 (Antasida & Pelindung Mukosa)", "Rebamipide 100mg (Tablet)", 25, "strip", "2027-09-01"),
    ("GIT 1 (Antasida & Pelindung Mukosa)", "Simethicone / Disflatyl 40mg (Tablet)", 40, "strip", "2027-11-30"),

    # === GIT 2: H2-Receptor Antagonist ===
    ("GIT 2 (H2 Blocker)", "Ranitidine 150mg (Tablet)", 45, "strip", "2027-01-25"),
    ("GIT 2 (H2 Blocker)", "Famotidine 20mg (Tablet)", 30, "strip", "2027-06-15"),
    ("GIT 2 (H2 Blocker)", "Famotidine 40mg (Tablet)", 25, "strip", "2027-07-20"),
    ("GIT 2 (H2 Blocker)", "Cimetidine 200mg (Tablet)", 20, "strip", "2027-05-10"),

    # === GIT 3: PPI (Proton Pump Inhibitor) ===
    ("GIT 3 (PPI)", "Omeprazole 20mg (Kapsul)", 50, "strip", "2027-03-05"),
    ("GIT 3 (PPI)", "Lansoprazole 30mg (Kapsul)", 40, "strip", "2027-05-18"),
    ("GIT 3 (PPI)", "Pantoprazole 40mg (Tablet)", 30, "strip", "2027-10-12"),
    ("GIT 3 (PPI)", "Esomeprazole 20mg (Tablet)", 25, "strip", "2027-12-01"),
    ("GIT 3 (PPI)", "Esomeprazole 40mg (Tablet)", 20, "strip", "2028-01-15"),

    # === GIT 4: Prokinetik, Antiemetik, Antispasmodik, Antidiare & Laksatif ===
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Domperidone 10mg (Tablet)", 40, "strip", "2027-02-28"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Domperidone Sirup 5mg/5ml 60ml (Botol)", 15, "botol", "2027-04-12"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Metoclopramide 10mg (Tablet)", 35, "strip", "2027-06-30"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Ondansetron 4mg (Tablet)", 30, "strip", "2027-08-22"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Ondansetron 8mg (Tablet)", 20, "strip", "2027-09-14"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Hyoscine Butylbromide 10mg (Tablet)", 25, "strip", "2027-07-07"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Loperamide 2mg (Tablet)", 40, "strip", "2027-10-10"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Attapulgite 600mg (Tablet)", 50, "strip", "2027-11-15"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Lactulose Sirup 60ml (Botol)", 12, "botol", "2027-03-30"),
    ("GIT 4 (Prokinetik, Antiemetik & Diare)", "Bisacodyl 5mg (Tablet)", 30, "strip", "2027-12-20"),

    # === ANTIHIS 1: Antihistamin Generasi 1 (Sedatif) ===
    ("ANTIHIS 1 (Generasi 1)", "Chlorpheniramine Maleate / CTM 4mg (Tablet)", 60, "strip", "2027-01-20"),
    ("ANTIHIS 1 (Generasi 1)", "CTM 4mg (Botol 100 Pil)", 5, "botol", "2027-03-15"),
    ("ANTIHIS 1 (Generasi 1)", "Diphenhydramine HCl 25mg (Kapsul)", 30, "strip", "2027-05-25"),
    ("ANTIHIS 1 (Generasi 1)", "Dexchlorpheniramine Maleate 2mg (Tablet)", 35, "strip", "2027-07-11"),
    ("ANTIHIS 1 (Generasi 1)", "Cyproheptadine 4mg (Tablet)", 25, "strip", "2027-08-19"),
    ("ANTIHIS 1 (Generasi 1)", "Dimenhydrinate 50mg (Tablet)", 30, "strip", "2027-09-28"),
    ("ANTIHIS 1 (Generasi 1)", "Promethazine 25mg (Tablet)", 20, "strip", "2027-10-05"),

    # === ANTIHIS 2: Antihistamin Generasi 2 (Non-Sedatif) ===
    ("ANTIHIS 2 (Generasi 2)", "Cetirizine 10mg (Tablet)", 55, "strip", "2027-02-10"),
    ("ANTIHIS 2 (Generasi 2)", "Cetirizine Sirup 5mg/5ml 60ml (Botol)", 18, "botol", "2027-04-08"),
    ("ANTIHIS 2 (Generasi 2)", "Loratadine 10mg (Tablet)", 45, "strip", "2027-06-22"),
    ("ANTIHIS 2 (Generasi 2)", "Desloratadine 5mg (Tablet)", 25, "strip", "2027-09-10"),
    ("ANTIHIS 2 (Generasi 2)", "Fexofenadine 120mg (Tablet)", 20, "strip", "2027-11-12"),
    ("ANTIHIS 2 (Generasi 2)", "Levocetirizine 5mg (Tablet)", 20, "strip", "2028-01-10"),

    # === SEMUA VITAMIN ===
    ("Vitamin (Semua Vitamin)", "Vitamin A 100.000 IU (Kapsul)", 80, "pil", "2027-03-12"),
    ("Vitamin (Semua Vitamin)", "Vitamin A 200.000 IU (Kapsul)", 60, "pil", "2027-06-18"),
    ("Vitamin (Semua Vitamin)", "Vitamin B1 / Thiamine 50mg (Tablet)", 40, "strip", "2027-04-25"),
    ("Vitamin (Semua Vitamin)", "Vitamin B6 / Pyridoxine 10mg (Tablet)", 45, "strip", "2027-05-14"),
    ("Vitamin (Semua Vitamin)", "Vitamin B12 / Cyanocobalamin 50mcg (Tablet)", 50, "strip", "2027-07-09"),
    ("Vitamin (Semua Vitamin)", "Mecobalamin 500mcg (Kapsul)", 35, "strip", "2027-08-30"),
    ("Vitamin (Semua Vitamin)", "Vitamin B Complex (Tablet)", 60, "strip", "2027-02-20"),
    ("Vitamin (Semua Vitamin)", "Vitamin C 50mg (Tablet)", 50, "strip", "2027-03-28"),
    ("Vitamin (Semua Vitamin)", "Vitamin C 500mg (Tablet)", 70, "strip", "2027-09-15"),
    ("Vitamin (Semua Vitamin)", "Vitamin D3 1000 IU (Tablet)", 40, "strip", "2027-10-20"),
    ("Vitamin (Semua Vitamin)", "Vitamin D3 4000 IU (Tablet)", 25, "strip", "2027-12-10"),
    ("Vitamin (Semua Vitamin)", "Vitamin E 100 IU (Kapsul Lunak)", 35, "strip", "2027-08-05"),
    ("Vitamin (Semua Vitamin)", "Vitamin E 400 IU (Kapsul Lunak)", 25, "strip", "2027-11-22"),
    ("Vitamin (Semua Vitamin)", "Vitamin K1 / Phytomenadione 10mg (Tablet)", 20, "strip", "2027-07-17"),
    ("Vitamin (Semua Vitamin)", "Asam Folat / Vit B9 400mcg (Tablet)", 55, "strip", "2027-06-01"),
    ("Vitamin (Semua Vitamin)", "Multivitamin & Zinc Sirup 60ml (Botol)", 20, "botol", "2027-04-14"),

    # === OBAT DARAH TINGGI (ANTIHIPERTENSI) ===
    ("Obat Darah Tinggi (Antihipertensi)", "Amlodipine 5mg (Tablet)", 60, "strip", "2027-02-05"),
    ("Obat Darah Tinggi (Antihipertensi)", "Amlodipine 10mg (Tablet)", 45, "strip", "2027-06-18"),
    ("Obat Darah Tinggi (Antihipertensi)", "Nifedipine 10mg (Tablet)", 30, "strip", "2027-04-30"),
    ("Obat Darah Tinggi (Antihipertensi)", "Captopril 12.5mg (Tablet)", 50, "strip", "2027-03-22"),
    ("Obat Darah Tinggi (Antihipertensi)", "Captopril 25mg (Tablet)", 50, "strip", "2027-07-15"),
    ("Obat Darah Tinggi (Antihipertensi)", "Captopril 50mg (Tablet)", 30, "strip", "2027-09-10"),
    ("Obat Darah Tinggi (Antihipertensi)", "Lisinopril 10mg (Tablet)", 25, "strip", "2027-10-05"),
    ("Obat Darah Tinggi (Antihipertensi)", "Ramipril 5mg (Tablet)", 25, "strip", "2027-11-18"),
    ("Obat Darah Tinggi (Antihipertensi)", "Candesartan 8mg (Tablet)", 40, "strip", "2027-05-12"),
    ("Obat Darah Tinggi (Antihipertensi)", "Candesartan 16mg (Tablet)", 35, "strip", "2027-08-25"),
    ("Obat Darah Tinggi (Antihipertensi)", "Valsartan 80mg (Tablet)", 30, "strip", "2027-09-30"),
    ("Obat Darah Tinggi (Antihipertensi)", "Bisoprolol 2.5mg (Tablet)", 35, "strip", "2027-04-19"),
    ("Obat Darah Tinggi (Antihipertensi)", "Bisoprolol 5mg (Tablet)", 40, "strip", "2027-10-14"),
    ("Obat Darah Tinggi (Antihipertensi)", "Propranolol 10mg (Tablet)", 30, "strip", "2027-06-28"),
    ("Obat Darah Tinggi (Antihipertensi)", "Furosemide 40mg (Tablet)", 45, "strip", "2027-03-11"),
    ("Obat Darah Tinggi (Antihipertensi)", "Hydrochlorothiazide / HCT 25mg (Tablet)", 30, "strip", "2027-08-08"),
    ("Obat Darah Tinggi (Antihipertensi)", "Spironolactone 25mg (Tablet)", 25, "strip", "2027-12-05"),

    # === OBAT GULA (ANTIDIABETIK) ===
    ("Obat Gula (Antidiabetik)", "Metformin 500mg (Tablet)", 70, "strip", "2027-01-30"),
    ("Obat Gula (Antidiabetik)", "Metformin 850mg (Tablet)", 40, "strip", "2027-07-12"),
    ("Obat Gula (Antidiabetik)", "Glimepiride 1mg (Tablet)", 35, "strip", "2027-03-18"),
    ("Obat Gula (Antidiabetik)", "Glimepiride 2mg (Tablet)", 50, "strip", "2027-06-24"),
    ("Obat Gula (Antidiabetik)", "Glimepiride 4mg (Tablet)", 30, "strip", "2027-09-19"),
    ("Obat Gula (Antidiabetik)", "Glibenclamide 5mg (Tablet)", 45, "strip", "2027-04-15"),
    ("Obat Gula (Antidiabetik)", "Gliclazide 80mg (Tablet)", 25, "strip", "2027-08-27"),
    ("Obat Gula (Antidiabetik)", "Acarbose 50mg (Tablet)", 30, "strip", "2027-05-21"),
    ("Obat Gula (Antidiabetik)", "Acarbose 100mg (Tablet)", 25, "strip", "2027-10-16"),
    ("Obat Gula (Antidiabetik)", "Pioglitazone 15mg (Tablet)", 20, "strip", "2027-11-08"),
    ("Obat Gula (Antidiabetik)", "Sitagliptin 100mg (Tablet)", 20, "strip", "2028-01-20"),
    ("Obat Gula (Antidiabetik)", "Vildagliptin 50mg (Tablet)", 25, "strip", "2027-12-12"),

    # === OBAT KOLESTEROL (ANTIHIPERLIPIDEMIA) ===
    ("Obat Kolesterol (Antihiperlipidemia)", "Simvastatin 10mg (Tablet)", 55, "strip", "2027-02-18"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Simvastatin 20mg (Tablet)", 50, "strip", "2027-06-11"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Atorvastatin 10mg (Tablet)", 40, "strip", "2027-04-22"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Atorvastatin 20mg (Tablet)", 45, "strip", "2027-08-14"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Atorvastatin 40mg (Tablet)", 25, "strip", "2027-10-28"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Rosuvastatin 10mg (Tablet)", 30, "strip", "2027-09-05"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Rosuvastatin 20mg (Tablet)", 20, "strip", "2027-12-18"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Pravastatin 20mg (Tablet)", 20, "strip", "2027-07-30"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Gemfibrozil 300mg (Kapsul)", 30, "strip", "2027-05-09"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Fenofibrate 100mg (Kapsul)", 25, "strip", "2027-08-19"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Fenofibrate 300mg (Kapsul)", 25, "strip", "2027-11-25"),
    ("Obat Kolesterol (Antihiperlipidemia)", "Ezetimibe 10mg (Tablet)", 15, "strip", "2028-02-10"),

    # === ANALGETIK & ANTIPIRETIK (GENERIK / OGB) ===
    ("Analgetik & Antipiretik", "Paracetamol 500mg (Tablet)", 100, "strip", "2027-01-25"),
    ("Analgetik & Antipiretik", "Paracetamol Sirup 120mg/5ml 60ml (Botol)", 25, "botol", "2027-03-18"),
    ("Analgetik & Antipiretik", "Paracetamol Drops 100mg/ml 15ml (Botol)", 15, "botol", "2027-04-22"),
    ("Analgetik & Antipiretik", "Ibuprofen 200mg (Tablet)", 50, "strip", "2027-05-10"),
    ("Analgetik & Antipiretik", "Ibuprofen 400mg (Tablet)", 60, "strip", "2027-06-28"),
    ("Analgetik & Antipiretik", "Ibuprofen Sirup 100mg/5ml 60ml (Botol)", 20, "botol", "2027-07-15"),
    ("Analgetik & Antipiretik", "Asam Mefenamat 500mg (Kaplet)", 70, "strip", "2027-02-24"),
    ("Analgetik & Antipiretik", "Natrium Diklofenak 25mg (Tablet)", 40, "strip", "2027-08-19"),
    ("Analgetik & Antipiretik", "Natrium Diklofenak 50mg (Tablet)", 55, "strip", "2027-09-12"),
    ("Analgetik & Antipiretik", "Kalium Diklofenak 50mg (Tablet)", 35, "strip", "2027-10-08"),
    ("Analgetik & Antipiretik", "Meloxicam 7.5mg (Tablet)", 40, "strip", "2027-05-30"),
    ("Analgetik & Antipiretik", "Meloxicam 15mg (Tablet)", 45, "strip", "2027-11-14"),
    ("Analgetik & Antipiretik", "Piroxicam 10mg (Kapsul)", 30, "strip", "2027-06-05"),
    ("Analgetik & Antipiretik", "Piroxicam 20mg (Kapsul)", 35, "strip", "2027-12-01"),
    ("Analgetik & Antipiretik", "Ketoprofen 100mg (Tablet)", 25, "strip", "2027-08-25"),
    ("Analgetik & Antipiretik", "Ketorolac 10mg (Tablet)", 20, "strip", "2027-09-30"),
    ("Analgetik & Antipiretik", "Metamizole / Antalgin 500mg (Tablet)", 50, "strip", "2027-04-11"),
    ("Analgetik & Antipiretik", "Tramadol 50mg (Kapsul)", 15, "strip", "2027-10-20"),
    ("Analgetik & Antipiretik", "Allopurinol 100mg (Tablet)", 50, "strip", "2027-03-14"),
    ("Analgetik & Antipiretik", "Allopurinol 300mg (Tablet)", 35, "strip", "2027-11-05"),

    # === ANTIBIOTIK (GENERIK / OGB) ===
    ("Antibiotik", "Amoxicillin 250mg (Kapsul)", 40, "strip", "2027-02-12"),
    ("Antibiotik", "Amoxicillin 500mg (Kaplet)", 80, "strip", "2027-03-25"),
    ("Antibiotik", "Amoxicillin Sirup Kering 125mg/5ml 60ml (Botol)", 25, "botol", "2027-04-18"),
    ("Antibiotik", "Amoxicillin + Asam Klavulanat 625mg (Tablet)", 25, "strip", "2027-07-09"),
    ("Antibiotik", "Ampicillin 500mg (Kaplet)", 35, "strip", "2027-05-20"),
    ("Antibiotik", "Cefadroxil 500mg (Kapsul)", 50, "strip", "2027-06-14"),
    ("Antibiotik", "Cefadroxil Sirup Kering 125mg/5ml 60ml (Botol)", 20, "botol", "2027-08-03"),
    ("Antibiotik", "Cefixime 100mg (Kapsul)", 45, "strip", "2027-04-29"),
    ("Antibiotik", "Cefixime 200mg (Kapsul)", 30, "strip", "2027-09-17"),
    ("Antibiotik", "Cefixime Sirup Kering 100mg/5ml 30ml (Botol)", 15, "botol", "2027-10-12"),
    ("Antibiotik", "Ciprofloxacin 500mg (Tablet)", 60, "strip", "2027-03-08"),
    ("Antibiotik", "Levofloxacin 500mg (Tablet)", 35, "strip", "2027-07-22"),
    ("Antibiotik", "Ofloxacin 200mg (Tablet)", 25, "strip", "2027-11-11"),
    ("Antibiotik", "Azithromycin 500mg (Tablet)", 40, "strip", "2027-06-30"),
    ("Antibiotik", "Erythromycin 500mg (Kaplet)", 30, "strip", "2027-08-14"),
    ("Antibiotik", "Clarithromycin 500mg (Tablet)", 20, "strip", "2027-12-09"),
    ("Antibiotik", "Doxycycline 100mg (Kapsul)", 35, "strip", "2027-05-16"),
    ("Antibiotik", "Tetracycline 500mg (Kapsul)", 30, "strip", "2027-09-04"),
    ("Antibiotik", "Metronidazole 500mg (Tablet)", 55, "strip", "2027-04-02"),
    ("Antibiotik", "Cotrimoxazole 480mg (Tablet)", 50, "strip", "2027-07-27"),
    ("Antibiotik", "Clindamycin 150mg (Kapsul)", 25, "strip", "2027-10-25"),
    ("Antibiotik", "Clindamycin 300mg (Kapsul)", 25, "strip", "2027-11-30"),
    ("Antibiotik", "Chloramphenicol 250mg (Kapsul)", 30, "strip", "2027-06-19"),
    ("Antibiotik", "Thiamphenicol 500mg (Kapsul)", 30, "strip", "2027-08-28"),

    # === OBAT GENERIK LAINNYA (KORTIKOSTEROID, PERNAPASAN, ANTIJAMUR, ANTIVIRUS, SALEP) ===
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Dexamethasone 0.5mg (Tablet)", 80, "strip", "2027-02-08"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Methylprednisolone 4mg (Tablet)", 60, "strip", "2027-05-12"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Methylprednisolone 8mg (Tablet)", 35, "strip", "2027-09-15"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Prednisone 5mg (Tablet)", 50, "strip", "2027-07-19"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Salbutamol 2mg (Tablet)", 45, "strip", "2027-03-29"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Salbutamol 4mg (Tablet)", 50, "strip", "2027-06-22"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Ambroxol 30mg (Tablet)", 60, "strip", "2027-04-14"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Ambroxol Sirup 15mg/5ml 60ml (Botol)", 20, "botol", "2027-08-11"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Guaifenesin / GG 100mg (Tablet)", 55, "strip", "2027-05-07"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Bromhexine 8mg (Tablet)", 45, "strip", "2027-10-03"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Acetylcysteine 200mg (Kapsul)", 40, "strip", "2027-11-18"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Aminophylline 200mg (Tablet)", 30, "strip", "2027-07-04"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Ketoconazole 200mg (Tablet)", 40, "strip", "2027-06-16"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Ketoconazole Krim 2% 10g (Tube/Botol)", 20, "botol", "2027-09-21"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Fluconazole 150mg (Kapsul)", 25, "pil", "2027-12-14"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Acyclovir 200mg (Tablet)", 35, "strip", "2027-04-27"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Acyclovir 400mg (Tablet)", 40, "strip", "2027-08-09"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Acyclovir Krim 5% 5g (Tube/Botol)", 20, "botol", "2027-10-19"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Hydrocortisone Krim 2.5% 5g (Tube/Botol)", 25, "botol", "2027-05-23"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Betamethasone Krim 0.1% 5g (Tube/Botol)", 20, "botol", "2027-07-13"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Gentamicin Salep Kulit 0.1% 5g (Tube/Botol)", 25, "botol", "2027-09-02"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Chloramphenicol Salep Mata 1% (Tube/Botol)", 20, "botol", "2027-06-28"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Pirantel Pamoat 125mg (Tablet)", 35, "strip", "2027-11-08"),
    ("Obat Generik (Kortikosteroid, Pernapasan & Lainnya)", "Albendazole 400mg (Tablet)", 40, "pil", "2027-12-22"),
]

with SessionLocal() as _s:
    _s.query(Prescription).filter(Prescription.status == "menunggu").update({"status": "masuk"})
    for jenis, nama, stok, satuan, exp in INITIAL_STOCK_DATA:
        if not _s.query(MedicineStock).filter(MedicineStock.nama_obat == nama).first():
            _s.add(MedicineStock(
                jenis_obat=jenis,
                nama_obat=nama,
                stok=stok,
                satuan=satuan,
                expired_date=exp,
            ))
    _s.commit()
