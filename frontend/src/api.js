const M1 = "/m1";
const M2 = "/m2";
const M3 = "/m3";
const M4 = "/m4";

export async function login(username, password) {
  const body = new URLSearchParams({ username, password });
  const res = await fetch(`${M4}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) throw new Error((await res.json()).detail || "Login gagal");
  return res.json();
}

export async function verifyOtp(username, otp) {
  const res = await fetch(`${M4}/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, otp }),
  });
  if (!res.ok) throw new Error((await res.json()).detail || "OTP salah");
  return res.json();
}

export async function register(username, password, role, specialization) {
  const res = await fetch(`${M4}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, role, specialization }),
  });
  if (!res.ok) throw new Error((await res.json()).detail || "Registrasi gagal");
  return res.json();
}

export async function getDokterList(specialization) {
  const url = specialization ? `${M4}/dokter?specialization=${encodeURIComponent(specialization)}` : `${M4}/dokter`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Gagal ambil daftar dokter");
  return res.json();
}

export async function getSpesialisasi() {
  const res = await fetch(`${M4}/spesialisasi`);
  if (!res.ok) throw new Error("Gagal ambil spesialisasi");
  return res.json();
}

export async function getRecords(username) {
  const res = await fetch(`${M1}/rekam-medis/${username}`);
  if (!res.ok) throw new Error("Gagal ambil rekam medis");
  return res.json();
}

export async function createRecord(data, token) {
  const res = await fetch(`${M1}/rekam-medis`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal simpan rekam medis");
  return res.json();
}

export async function createRoom(data, token) {
  const res = await fetch(`${M2}/konsultasi/buat-room`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal buat room");
  return res.json();
}

export async function sendMessage(data, token) {
  const res = await fetch(`${M2}/konsultasi/kirim-pesan`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal kirim pesan");
  return res.json();
}

export async function chatHistory(roomId) {
  const res = await fetch(`${M2}/konsultasi/${roomId}/riwayat`);
  if (!res.ok) throw new Error("Gagal ambil riwayat");
  return res.json();
}

export async function doctorRooms(username) {
  const res = await fetch(`${M2}/konsultasi/dokter/${username}`);
  if (!res.ok) throw new Error("Gagal ambil rooms");
  return res.json();
}

export async function patientRooms(username) {
  const res = await fetch(`${M2}/konsultasi/pasien/${username}`);
  if (!res.ok) throw new Error("Gagal ambil rooms");
  return res.json();
}

export async function getPrescriptions(username) {
  const res = await fetch(`${M3}/resep/${username}`);
  if (!res.ok) throw new Error("Gagal ambil resep");
  return res.json();
}

export async function createPrescription(data, token) {
  const res = await fetch(`${M3}/resep`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal buat resep");
  return res.json();
}

export async function dispensePrescription(id, token) {
  const res = await fetch(`${M3}/resep/${id}/dispense`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal dispense");
  return res.json();
}

export async function getAllPrescriptions(status = "") {
  const q = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await fetch(`${M3}/resep${q}`);
  if (!res.ok) throw new Error("Gagal ambil semua resep");
  return res.json();
}

export async function updatePrescription(id, data, token) {
  const res = await fetch(`${M3}/resep/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal update resep");
  return res.json();
}

export async function updatePrescriptionStatus(id, status, token) {
  const res = await fetch(`${M3}/resep/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Gagal ubah status resep");
  return res.json();
}

export async function getMedicines(jenis = "") {
  const q = jenis ? `?jenis_obat=${encodeURIComponent(jenis)}` : "";
  const res = await fetch(`${M3}/obat${q}`);
  if (!res.ok) throw new Error("Gagal ambil daftar obat");
  return res.json();
}

export async function addMedicine(data, token) {
  const res = await fetch(`${M3}/obat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal tambah obat");
  return res.json();
}

export async function updateMedicine(id, data, token) {
  const res = await fetch(`${M3}/obat/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal update obat");
  return res.json();
}

export async function deleteMedicine(id, token) {
  const res = await fetch(`${M3}/obat/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Gagal hapus obat");
  return res.json();
}

export async function getAllUsers() {
  const res = await fetch(`${M4}/users`);
  if (!res.ok) throw new Error("Gagal ambil daftar user");
  return res.json();
}

export async function updateUserAdmin(username, data) {
  const res = await fetch(`${M4}/users/${encodeURIComponent(username)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Gagal update user");
  return res.json();
}

export async function deleteUserAdmin(username) {
  const res = await fetch(`${M4}/users/${encodeURIComponent(username)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Gagal hapus user");
  return res.json();
}

export async function getAuditLogs() {
  const res = await fetch(`${M4}/audit-logs`);
  if (!res.ok) throw new Error("Gagal ambil audit log");
  return res.json();
}

export async function checkAllServicesHealth() {
  const services = [
    { code: "M1", name: "Rekam Medis (AES-256)", url: `${M1}/health` },
    { code: "M2", name: "Telekonsultasi", url: `${M2}/health` },
    { code: "M3", name: "E-Resep & Farmasi", url: `${M3}/health` },
    { code: "M4", name: "Auth, OTP & Audit Trail", url: `${M4}/health` },
  ];
  return Promise.all(
    services.map(async (s) => {
      const t0 = performance.now();
      try {
        const res = await fetch(s.url);
        const ms = Math.round(performance.now() - t0);
        if (!res.ok) return { ...s, ok: false, ms, data: null };
        const data = await res.json();
        return { ...s, ok: true, ms, data };
      } catch {
        return { ...s, ok: false, ms: 0, data: null };
      }
    })
  );
}
