import { useState, useEffect } from "react";
import * as api from "./api";
import { AdminResepTab, AdminAuditTab, AdminLayananTab } from "./AdminTabs";

const C = {
  teal: "#00A896", tealDark: "#007A70", tealLight: "#E6F7F6",
  bg: "linear-gradient(160deg, #E8F8F7 0%, #F5FCFB 50%, #FFFFFF 100%)",
  white: "#FFFFFF", text: "#1E293B", muted: "#64748B",
  border: "#D5ECEA", red: "#DC2626", redLight: "#FEE2E2",
  green: "#16A34A", greenLight: "#DCFCE7",
  yellow: "#D97706", yellowLight: "#FEF3C7",
  blue: "#0284C7", blueLight: "#E0F2FE",
};

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: "•" },
  { key: "rekam-medis", label: "Rekam Medis", icon: "•", roles: ["pasien", "dokter", "admin"] },
  { key: "konsultasi", label: "Konsultasi", icon: "•", roles: ["pasien", "dokter", "admin"] },
  { key: "resep", label: "Resep Digital", icon: "•" },
  { key: "stok-obat", label: "Stok Obat Farmasi", icon: "•", roles: ["farmasi", "admin"] },
  { key: "admin-panel", label: "Panel Admin & Audit", icon: "•", roles: ["admin"] },
];

const card = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #FAFEFD 100%)",
  borderRadius: 10, padding: "20px 22px",
  boxShadow: "0 2px 10px rgba(0, 122, 112, 0.06)",
  border: "1px solid #D5ECEA", marginBottom: 20,
};
const input = {
  width: "100%", padding: "10px 14px", borderRadius: 8,
  border: "1px solid #CBE5E2", fontSize: 14, outline: "none",
  boxSizing: "border-box", background: "#FFFFFF", color: "#1E293B",
};
const btnPrimary = {
  background: "linear-gradient(135deg, #00A896 0%, #007A70 100%)",
  color: "#FFFFFF", border: "none", borderRadius: 8, padding: "10px 20px",
  fontSize: 14, fontWeight: 600, cursor: "pointer", width: "100%",
  boxShadow: "0 2px 8px rgba(0, 168, 150, 0.25)",
};
const btnSecondary = {
  background: "#F0FAF9", color: "#007A70",
  border: "1px solid #00A896", borderRadius: 8, padding: "9px 18px",
  fontSize: 13, fontWeight: 600, cursor: "pointer",
};
const label = { display: "block", fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 6 };

function Alert({ type, msg }) {
  if (!msg) return null;
  const bg = type === "error" ? C.redLight : C.greenLight;
  const color = type === "error" ? C.red : "#166534";
  return <div style={{ background: bg, color, borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 12 }}>{msg}</div>;
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 8 }}>
      <span style={{ fontSize: 26, fontWeight: 700, color: C.text }}>MediConnect</span>
    </div>
  );
}

/* ═══ LOGIN ═══ */
function LoginPage({ onLogin, onGoRegister }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [otpPreview, setOtpPreview] = useState("");
  const [tempUsername, setTempUsername] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault(); setErr(""); setLoading(true);
    try {
      const res = await api.login(username, password);
      if (res.otp_required) { setOtpPreview(res.otp_preview); setTempUsername(res.temp_username); setOtpStep(true); }
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  async function handleOtp(e) {
    e.preventDefault(); setErr(""); setLoading(true);
    try { const res = await api.verifyOtp(tempUsername, otp); onLogin(res); }
    catch (e) { setErr(e.message); }
    setLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}><Logo /><p style={{ color: C.muted, fontSize: 14, margin: 0 }}>Platform Kesehatan Digital Terintegrasi</p></div>
        <div style={card}>
          {!otpStep ? (
            <>
              <h2 style={{ margin: "0 0 20px", fontSize: 20, color: C.text }}>Masuk ke Akun</h2>
              <Alert type="error" msg={err} />
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: 16 }}><label style={label}>Username</label><input style={input} value={username} onChange={e => setUsername(e.target.value)} placeholder="Masukkan username" required /></div>
                <div style={{ marginBottom: 20 }}><label style={label}>Password</label><input style={input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan password" required /></div>
                <button style={btnPrimary} type="submit" disabled={loading}>{loading ? "Memproses..." : "Masuk"}</button>
              </form>
              <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: C.muted }}>
                Belum punya akun? <span style={{ color: C.teal, cursor: "pointer", fontWeight: 600 }} onClick={onGoRegister}>Daftar di sini</span>
              </p>
            </>
          ) : (
            <>
              <h2 style={{ margin: "0 0 8px", fontSize: 20, color: C.text }}>Verifikasi OTP</h2>
              <p style={{ color: C.muted, fontSize: 13, marginBottom: 16 }}>Masukkan kode OTP untuk melanjutkan.</p>
              <div style={{ background: C.tealLight, borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 14 }}>
                🔑 <strong>Kode OTP Anda:</strong> <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 4 }}>{otpPreview}</span>
              </div>
              <Alert type="error" msg={err} />
              <form onSubmit={handleOtp}>
                <div style={{ marginBottom: 20 }}><label style={label}>Kode OTP</label><input style={input} value={otp} onChange={e => setOtp(e.target.value)} placeholder="Masukkan 6 digit OTP" required /></div>
                <button style={btnPrimary} type="submit" disabled={loading}>{loading ? "Memverifikasi..." : "Verifikasi OTP"}</button>
              </form>
              <p style={{ textAlign: "center", marginTop: 12, fontSize: 13 }}><span style={{ color: C.teal, cursor: "pointer" }} onClick={() => { setOtpStep(false); setErr(""); }}>← Kembali</span></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══ REGISTER ═══ */
function RegisterPage({ onGoLogin }) {
  const SPESIALISASI = [
    "Dokter Umum","Spesialis Penyakit Dalam (Internist)","Spesialis Jantung & Pembuluh Darah",
    "Spesialis Anak (Pediatri)","Spesialis Kandungan & Kebidanan (Obgyn)","Spesialis Bedah Umum",
    "Spesialis Bedah Ortopedi & Traumatologi","Spesialis Saraf (Neurologi)","Spesialis Mata (Oftalmologi)",
    "Spesialis THT-KL","Spesialis Kulit & Kelamin (Dermatologi)","Spesialis Jiwa (Psikiatri)",
    "Spesialis Radiologi","Spesialis Paru (Pulmonologi)","Spesialis Urologi","Spesialis Gizi Klinik",
  ];
  const [form, setForm] = useState({ username: "", password: "", role: "pasien", specialization: "Dokter Umum" });
  const [err, setErr] = useState(""); const [success, setSuccess] = useState(""); const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); setErr(""); setSuccess(""); setLoading(true);
    try {
      await api.register(form.username, form.password, form.role, form.role === "dokter" ? form.specialization : null);
      setSuccess("Registrasi berhasil! Silakan login."); setTimeout(onGoLogin, 1500);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}><Logo /><p style={{ color: C.muted, fontSize: 14, margin: 0 }}>Platform Kesehatan Digital Terintegrasi</p></div>
        <div style={card}>
          <h2 style={{ margin: "0 0 20px", fontSize: 20, color: C.text }}>Buat Akun Baru</h2>
          <Alert type="error" msg={err} /><Alert type="success" msg={success} />
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}><label style={label}>Username</label><input style={input} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="Masukkan username" required /></div>
            <div style={{ marginBottom: 16 }}><label style={label}>Password</label><input style={input} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Masukkan password" required /></div>
            <div style={{ marginBottom: 16 }}>
              <label style={label}>Daftar sebagai</label>
              <select style={input} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="pasien">Pasien</option>
                <option value="dokter">Dokter</option>
                <option value="farmasi">Farmasi</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {form.role === "dokter" && (
              <div style={{ marginBottom: 16 }}>
                <label style={label}>Spesialisasi (Standar Kemenkes)</label>
                <select style={input} value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })}>
                  {SPESIALISASI.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <button style={btnPrimary} type="submit" disabled={loading}>{loading ? "Mendaftar..." : "Daftar"}</button>
          </form>
          <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: C.muted }}>
            Sudah punya akun? <span style={{ color: C.teal, cursor: "pointer", fontWeight: 600 }} onClick={onGoLogin}>Masuk di sini</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══ DASHBOARD LAYOUT ═══ */
function Dashboard({ user, token, onLogout }) {
  const [tab, setTab] = useState("dashboard");
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: C.bg, fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" }}>
      <div style={{ width: 230, background: "linear-gradient(180deg, #FFFFFF 0%, #EDF9F8 100%)", borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
        <div style={{ padding: "0 20px 24px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 18, fontWeight: 700, color: C.text }}>MediConnect</span>
          </div>
        </div>
        <div style={{ padding: "16px 12px", flex: 1 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1, marginBottom: 8, padding: "0 8px" }}>MENU UTAMA</p>
          {NAV.filter(n => !n.roles || n.roles.includes(user.role)).map(n => (
            <div key={n.key} onClick={() => setTab(n.key)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 2, background: tab === n.key ? C.tealLight : "transparent", color: tab === n.key ? C.tealDark : C.text, borderLeft: tab === n.key ? "3px solid #00A896" : "3px solid transparent", fontWeight: tab === n.key ? 600 : 400, fontSize: 14 }}>
              <span>{n.icon}</span><span>{n.label}</span>
              {tab === n.key && <span style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: C.teal }} />}
            </div>
          ))}
        </div>
        <div style={{ margin: "0 16px 12px", paddingTop: 12, borderTop: `1px solid ${C.border}`, fontSize: 11, color: C.muted }}>
          MediConnect SIMRS · Standar Kemenkes
        </div>
        <div style={{ padding: "0 12px" }}>
          <div onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, cursor: "pointer", color: C.muted, fontSize: 14 }}>
            <span>→</span><span>Keluar</span>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ background: "#FFFFFF", borderBottom: `1px solid ${C.border}`, padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={{ margin: 0, fontSize: 12, color: C.muted }}>MediConnect / {NAV.find(n => n.key === tab)?.label}</p>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.text }}>{NAV.find(n => n.key === tab)?.label}</h2>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{user.username}</div>
                <div style={{ fontSize: 11, color: C.muted, textTransform: "capitalize" }}>{user.specialization || user.role}</div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ padding: 28, flex: 1, overflowY: "auto" }}>
          {tab === "dashboard" && <DashboardTab user={user} onNavigate={setTab} />}
          {tab === "rekam-medis" && <RekamMedisTab user={user} token={token} />}
          {tab === "konsultasi" && <KonsultasiTab user={user} token={token} />}
          {tab === "resep" && <ResepTab user={user} token={token} />}
          {tab === "stok-obat" && <StokObatTab user={user} token={token} />}
          {tab === "admin-panel" && <AdminTab user={user} token={token} />}
        </div>
      </div>
    </div>
  );
}

/* ═══ DASHBOARD TAB ═══ */
function DashboardTab({ user, onNavigate }) {
  const [stats, setStats] = useState({ services: [], reseps: [], obats: [], rooms: [], users: [] });

  useEffect(() => {
    async function loadSummary() {
      const services = await api.checkAllServicesHealth().catch(() => []);
      let reseps = [], obats = [], rooms = [], users = [];
      try {
        if (user.role === "pasien") {
          reseps = await api.getPrescriptions(user.username);
          rooms = await api.patientRooms(user.username);
        } else if (user.role === "dokter") {
          rooms = await api.doctorRooms(user.username);
        } else if (user.role === "farmasi") {
          reseps = await api.getAllPrescriptions();
          obats = await api.getMedicines();
        } else if (user.role === "admin") {
          reseps = await api.getAllPrescriptions();
          obats = await api.getMedicines();
          users = await api.getAllUsers();
        }
      } catch {}
      setStats({
        services: Array.isArray(services) ? services : [],
        reseps: Array.isArray(reseps) ? reseps : [],
        obats: Array.isArray(obats) ? obats : [],
        rooms: Array.isArray(rooms) ? rooms : [],
        users: Array.isArray(users) ? users : [],
      });
    }
    loadSummary();
  }, [user.username, user.role]);

  const roleInfo = {
    pasien: { badge: "Pasien Terverifikasi", desc: "Akses rekam medis terenkripsi, telekonsultasi dokter spesialis, dan resep digital Anda." },
    dokter: { badge: user.specialization || "Dokter", desc: "Kelola ruang konsultasi pasien, catat rekam medis ICD-10, dan terbitkan resep digital." },
    farmasi: { badge: "Instalasi Farmasi", desc: "Proses peracikan resep masuk, kontrol stok per strip/botol/pil, dan pantau Expired Date (FEFO)." },
    admin: { badge: "Administrator Sistem", desc: "Pantau kesehatan microservice (M1–M4), kelola pengguna, dan tinjau Audit Trail keamanan." },
  }[user.role] || { badge: user.role, desc: "Platform Telemedis & Rekam Medis Elektronik Terintegrasi." };

  const healthyCount = stats.services.filter(s => s.ok).length;
  const statCard = (title, value, sub, icon, accent = C.teal) => (
    <div style={{ ...card, marginBottom: 0, padding: "18px 20px", borderLeft: `4px solid ${accent}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: 0.4 }}>{title}</span>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: C.text, margin: "8px 0 4px" }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted }}>{sub}</div>
    </div>
  );

  return (
    <div>
      <div style={{ ...card, background: "linear-gradient(135deg, #007A70 0%, #00A896 60%, #2EC4B6 100%)", color: C.white, border: "none", padding: "28px 30px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <span style={{ display: "inline-block", fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20, background: "rgba(255,255,255,0.16)", marginBottom: 10, letterSpacing: 0.5 }}>
               {roleInfo.badge.toUpperCase()}
            </span>
            <h2 style={{ margin: "0 0 6px", fontSize: 24, fontWeight: 700 }}>Selamat datang, {user.username}</h2>
            <p style={{ margin: 0, opacity: 0.88, fontSize: 14, maxWidth: 620 }}>{roleInfo.desc}</p>
          </div>
          <div style={{ background: "rgba(255,255,255,0.1)", padding: "12px 16px", borderRadius: 12, fontSize: 12 }}>
            <div style={{ opacity: 0.8, marginBottom: 4 }}>Status Platform</div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              {healthyCount === 4 ? "Semua Layanan Aktif (4/4)" : `${healthyCount}/4 Layanan Aktif`}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 16, marginBottom: 20 }}>
        {user.role === "pasien" && (
          <>
            {statCard("Ruang Konsultasi", stats.rooms.length, "Sesi konsultasi Anda", "", C.teal)}
            {statCard("Resep Digital", stats.reseps.length, `${stats.reseps.filter(r => r.status !== "diterima").length} sedang diproses`, "", C.blue)}
            {statCard("Keamanan Data", "AES-256", "Standar UU PDP & HIPAA", "", C.green)}
            {statCard("Standar Medis", "HL7 / FHIR", "Terintegrasi Kemenkes", "", C.yellow)}
          </>
        )}
        {user.role === "dokter" && (
          <>
            {statCard("Antrean Konsultasi", stats.rooms.length, "Room pasien terdaftar", "", C.teal)}
            {statCard("Katalog Formularium", Object.keys(DRUG_CATALOG).length, "Kelompok diagnosa aktif", "", C.blue)}
            {statCard("Spesialisasi", user.specialization || "Umum", "Terverifikasi M4 Auth", "", C.green)}
            {statCard("Layanan Aktif", `${healthyCount}/4`, "Microservices sehat", "", C.yellow)}
          </>
        )}
        {user.role === "farmasi" && (
          <>
            {statCard("Resep Baru Masuk", stats.reseps.filter(r => r.status === "masuk").length, "Menunggu peracikan", "", C.yellow)}
            {statCard("Sedang Diracik", stats.reseps.filter(r => r.status === "diracik" || r.status === "disiapkan").length, "Dalam proses farmasi", "", C.blue)}
            {statCard("Total Item Obat", stats.obats.length, `${stats.obats.filter(o => o.stok <= 5).length} stok menipis`, "", C.teal)}
            {statCard("Resep Diserahkan", stats.reseps.filter(r => r.status === "diterima").length, "Selesai diterima pasien", "✅", C.green)}
          </>
        )}
        {user.role === "admin" && (
          <>
            {statCard("Total Pengguna", stats.users.length, `${stats.users.filter(u => u.role === "dokter").length} dokter aktif`, "", C.teal)}
            {statCard("Total Resep", stats.reseps.length, `${stats.reseps.filter(r => r.status === "masuk").length} menunggu farmasi`, "", C.blue)}
            {statCard("Inventori Obat", stats.obats.length, `${stats.obats.filter(o => o.sisa_hari_expired <= 60).length} mendekati expired`, "", C.yellow)}
            {statCard("Kesehatan Sistem", `${healthyCount}/4`, "Microservices M1–M4", "", healthyCount === 4 ? C.green : C.red)}
          </>
        )}
      </div>

      <div style={card}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Akses Cepat</h3>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {(user.role === "pasien" || user.role === "dokter") && (
            <>
              <button onClick={() => onNavigate?.("konsultasi")} style={{ ...btnPrimary, width: "auto" }}>Buka Konsultasi</button>
              <button onClick={() => onNavigate?.("rekam-medis")} style={{ ...btnSecondary }}>Lihat Rekam Medis</button>
            </>
          )}
          <button onClick={() => onNavigate?.("resep")} style={{ ...btnSecondary }}>Buka Resep Digital</button>
          {(user.role === "farmasi" || user.role === "admin") && (
            <button onClick={() => onNavigate?.("stok-obat")} style={{ ...btnPrimary, width: "auto" }}>Kelola Stok Obat</button>
          )}
          {user.role === "admin" && (
            <button onClick={() => onNavigate?.("admin-panel")} style={{ ...btnSecondary }}>Buka Panel Admin & Audit</button>
          )}
        </div>
      </div>

      <div style={card}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Status Layanan Sistem (M1–M4)</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          {stats.services.map(s => (
            <div key={s.code} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{s.code} · {s.name}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Latensi: {s.ok ? `${s.ms} ms` : "—"}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 20, background: s.ok ? C.greenLight : C.redLight, color: s.ok ? C.green : C.red }}>
                {s.ok ? "ONLINE" : "OFFLINE"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RekamMedisTab({ user, token }) {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ patient_username: "", dokter_username: user.username, diagnosis_icd10: "", alergi: "", tindakan: "" });
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [loading, setLoading] = useState(false);

  async function load(u) {
    try { setRecords(await api.getRecords(u)); setErr(""); } catch (e) { setErr(e.message); setRecords([]); }
  }

  async function handleSubmit(e) {
    e.preventDefault(); setErr(""); setMsg(""); setLoading(true);
    try { await api.createRecord(form, token); setMsg("Rekam medis tersimpan!"); load(form.patient_username); } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  return (
    <div>
      {user.role === "dokter" && (
        <div style={card}>
          <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>Tambah Rekam Medis</h3>
          <Alert type="error" msg={err} /><Alert type="success" msg={msg} />
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <div><label style={label}>Username pasien</label><input style={input} value={form.patient_username} onChange={e => setForm({ ...form, patient_username: e.target.value })} placeholder="Username pasien" required /></div>
              <div><label style={label}>Diagnosis ICD-10</label><input style={input} value={form.diagnosis_icd10} onChange={e => setForm({ ...form, diagnosis_icd10: e.target.value })} placeholder="Contoh: J00, A15" required /></div>
              <div><label style={label}>Riwayat Alergi</label><textarea style={{ ...input, height: 70, resize: "vertical" }} value={form.alergi} onChange={e => setForm({ ...form, alergi: e.target.value })} placeholder="Alergi pasien (jika ada)" required /></div>
              <div><label style={label}>Tindakan Medis</label><textarea style={{ ...input, height: 70, resize: "vertical" }} value={form.tindakan} onChange={e => setForm({ ...form, tindakan: e.target.value })} placeholder="Tindakan yang dilakukan" required /></div>
            </div>
            <button style={{ ...btnPrimary, width: "auto", padding: "10px 24px" }} disabled={loading}>{loading ? "Menyimpan..." : "Simpan Rekam Medis"}</button>
          </form>
        </div>
      )}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div><h3 style={{ margin: 0, fontSize: 16 }}>Rekam Medis Elektronik</h3><p style={{ margin: "4px 0 0", fontSize: 12, color: C.muted }}>Riwayat kesehatan pasien.</p></div>
          <button onClick={() => load(search || user.username)} style={{ ...btnSecondary, padding: "8px 16px", fontSize: 12 }}>↻ Muat ulang</button>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <input style={{ ...input, flex: 1 }} placeholder="Cari username pasien..." value={search} onChange={e => setSearch(e.target.value)} />
          <button onClick={() => load(search || user.username)} style={{ ...btnPrimary, width: "auto", padding: "10px 20px" }}>Cari</button>
        </div>
        {records.length === 0 ? <p style={{ color: C.muted, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Belum ada rekam medis.</p> :
          records.map(r => (
            <div key={r.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 16, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ background: C.tealLight, color: C.tealDark, borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 600 }}>ICD-10: {r.diagnosis_icd10}</span>
                <span style={{ background: "#dbeafe", color: "#1d4ed8", borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>FHIR ✓</span>
              </div>
              <div style={{ fontSize: 13 }}><strong>Pasien:</strong> {r.patient_username} · <strong>Dokter:</strong> {r.dokter_username}</div>
              <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}><strong>Alergi:</strong> {r.alergi}</div>
              <div style={{ fontSize: 13, color: C.muted }}><strong>Tindakan:</strong> {r.tindakan}</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>{new Date(r.timestamp).toLocaleString("id-ID")}</div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ═══ KONSULTASI TAB ═══ */
function KonsultasiTab({ user, token }) {
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);

  // Auto-refresh pesan setiap 1 detik & daftar room setiap 3 detik tanpa perlu refresh browser
  useEffect(() => {
    const roomTimer = setInterval(async () => {
      try {
        const r = user.role === "dokter"
          ? await api.doctorRooms(user.username)
          : await api.patientRooms(user.username);
        if (Array.isArray(r)) setRooms(r);
      } catch {}
    }, 3000);
    return () => clearInterval(roomTimer);
  }, [user.username, user.role]);

  useEffect(() => {
    if (!activeRoom?.id) return;
    const timer = setInterval(async () => {
      try {
        const hist = await api.chatHistory(activeRoom.id);
        if (Array.isArray(hist)) setMessages(hist);
      } catch {}
    }, 1000);
    return () => clearInterval(timer);
  }, [activeRoom?.id]);
  const [messages, setMessages] = useState([]);
  const [chat, setChat] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  // Pasien — pilih dokter
  const [step, setStep] = useState("list"); // list | pilih-spesialis | pilih-dokter | konfirmasi
  const [spesialisasiList, setSpesialisasiList] = useState([]);
  const [selectedSpesialis, setSelectedSpesialis] = useState("");
  const [dokterList, setDokterList] = useState([]);
  const [selectedDokter, setSelectedDokter] = useState(null);
  const [topic, setTopic] = useState("");

  // Dokter — buat room
  const [dokterForm, setDokterForm] = useState({ patient_username: "", topic: "" });

  useEffect(() => { loadRooms(); }, []);

  async function loadRooms() {
    try {
      const r = user.role === "dokter" ? await api.doctorRooms(user.username) : await api.patientRooms(user.username);
      setRooms(Array.isArray(r) ? r : []);
    } catch (e) { setErr(e.message); }
  }

  async function openRoom(room) {
    setActiveRoom(room);
    try { const h = await api.chatHistory(room.id); setMessages(Array.isArray(h) ? h : []); } catch {}
  }

  async function loadSpesialisasi() {
    try {
      const r = await api.getSpesialisasi();
      setSpesialisasiList(r.spesialisasi || []);
      setStep("pilih-spesialis");
    } catch {}
  }

  async function loadDokter(spesialis) {
    setSelectedSpesialis(spesialis);
    try {
      const r = await api.getDokterList(spesialis);
      setDokterList(Array.isArray(r) ? r : []);
      setStep("pilih-dokter");
    } catch {}
  }

  async function handleBuatRoomPasien() {
    if (!selectedDokter || !topic) return;
    try {
      await api.createRoom({ patient_username: user.username, dokter_username: selectedDokter.username, topic, specialization: selectedSpesialis }, token);
      setMsg("Room konsultasi berhasil dibuat!");
      setStep("list"); setSelectedDokter(null); setTopic(""); loadRooms();
    } catch (e) { setErr(e.message); }
  }

  async function handleBuatRoomDokter(e) {
    e.preventDefault();
    try {
      await api.createRoom({ patient_username: dokterForm.patient_username, dokter_username: user.username, topic: dokterForm.topic, specialization: user.specialization }, token);
      setMsg("Room berhasil dibuat!"); setDokterForm({ patient_username: "", topic: "" }); loadRooms();
    } catch (e) { setErr(e.message); }
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!chat.trim()) return;
    try {
      await api.sendMessage({ room_id: activeRoom.id, sender_username: user.username, message: chat }, token);
      setChat("");
      const h = await api.chatHistory(activeRoom.id); setMessages(Array.isArray(h) ? h : []);
    } catch {}
  }

  return (
    <div>
      <Alert type="error" msg={err} /><Alert type="success" msg={msg} />

      {/* ── PASIEN: Pilih Dokter Flow ── */}
      {user.role === "pasien" && (
        <div style={card}>
          {step === "list" && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Mulai Konsultasi Baru</h3>
              <button onClick={loadSpesialisasi} style={{ ...btnPrimary, width: "auto", padding: "10px 20px" }}>+ Pilih Dokter</button>
            </div>
          )}
          {step === "pilih-spesialis" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <button onClick={() => setStep("list")} style={{ ...btnSecondary, padding: "6px 14px", fontSize: 12 }}>← Kembali</button>
                <h3 style={{ margin: 0, fontSize: 16 }}>Pilih Spesialisasi Dokter</h3>
              </div>
              <p style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>Standar Kemenkes — pilih sesuai kebutuhan kesehatan Anda</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {spesialisasiList.map(s => (
                  <div key={s} onClick={() => loadDokter(s)} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: "14px 16px", cursor: "pointer", transition: "0.2s", background: C.white }}
                    onMouseOver={e => e.currentTarget.style.borderColor = C.teal}
                    onMouseOut={e => e.currentTarget.style.borderColor = C.border}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{s}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {step === "pilih-dokter" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <button onClick={() => setStep("pilih-spesialis")} style={{ ...btnSecondary, padding: "6px 14px", fontSize: 12 }}>← Kembali</button>
                <h3 style={{ margin: 0, fontSize: 16 }}>Pilih Dokter — {selectedSpesialis}</h3>
              </div>
              {dokterList.length === 0 ? (
                <p style={{ color: C.muted, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Belum ada dokter dengan spesialisasi ini. Coba spesialisasi lain.</p>
              ) : (
                <div style={{ display: "grid", gap: 10 }}>
                  {dokterList.map(d => (
                    <div key={d.username} onClick={() => { setSelectedDokter(d); setStep("konfirmasi"); }}
                      style={{ border: `2px solid ${selectedDokter?.username === d.username ? C.teal : C.border}`, borderRadius: 12, padding: 16, cursor: "pointer", display: "flex", alignItems: "center", gap: 14, background: C.white }}>
                      <div style={{ background: C.teal, color: C.white, borderRadius: "50%", width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 }}>{d.username[0].toUpperCase()}</div>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: C.text }}>dr. {d.username}</div>
                        <div style={{ fontSize: 12, color: C.muted }}>{d.specialization}</div>
                      </div>
                      <span style={{ marginLeft: "auto", color: C.teal, fontSize: 20 }}>→</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {step === "konfirmasi" && selectedDokter && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <button onClick={() => setStep("pilih-dokter")} style={{ ...btnSecondary, padding: "6px 14px", fontSize: 12 }}>← Kembali</button>
                <h3 style={{ margin: 0, fontSize: 16 }}>Konfirmasi Konsultasi</h3>
              </div>
              <div style={{ background: C.tealLight, borderRadius: 12, padding: 20, marginBottom: 16 }}>
                <div style={{ fontSize: 14, color: C.muted, marginBottom: 4 }}>Dokter yang dipilih</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.tealDark }}>dr. {selectedDokter.username}</div>
                <div style={{ fontSize: 13, color: C.muted }}>{selectedDokter.specialization}</div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={label}>Keluhan / Topik Konsultasi</label>
                <input style={input} value={topic} onChange={e => setTopic(e.target.value)} placeholder="Contoh: Sakit kepala dan demam sejak 2 hari" />
              </div>
              <button onClick={handleBuatRoomPasien} style={btnPrimary}>Mulai Konsultasi</button>
            </div>
          )}
        </div>
      )}

      {/* ── DOKTER: Buat Room ── */}
      {user.role === "dokter" && (
        <div style={card}>
          <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>Buat Room Konsultasi</h3>
          <form onSubmit={handleBuatRoomDokter} style={{ display: "flex", gap: 10 }}>
            <input style={{ ...input, flex: 1 }} placeholder="Username pasien" value={dokterForm.patient_username} onChange={e => setDokterForm({ ...dokterForm, patient_username: e.target.value })} required />
            <input style={{ ...input, flex: 2 }} placeholder="Topik konsultasi" value={dokterForm.topic} onChange={e => setDokterForm({ ...dokterForm, topic: e.target.value })} required />
            <button style={{ ...btnPrimary, width: "auto", padding: "10px 20px" }}>+ Buat Room</button>
          </form>
        </div>
      )}

      {/* ── Daftar Room + Chat ── */}
      <div style={{ display: "grid", gridTemplateColumns: activeRoom ? "1fr 1.2fr" : "1fr", gap: 16 }}>
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>Daftar Room Konsultasi</h3>
            <button onClick={loadRooms} style={{ ...btnSecondary, padding: "6px 14px", fontSize: 12 }}>↻</button>
          </div>
          {rooms.length === 0 ? <p style={{ color: C.muted, fontSize: 13, textAlign: "center", padding: "20px 0" }}>Belum ada room konsultasi.</p> :
            rooms.map(r => (
              <div key={r.id} onClick={() => openRoom(r)} style={{ border: `1px solid ${activeRoom?.id === r.id ? C.teal : C.border}`, borderRadius: 10, padding: 14, marginBottom: 8, cursor: "pointer", background: activeRoom?.id === r.id ? C.tealLight : C.white }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{r.topic || "Konsultasi"}</div>
                <div style={{ fontSize: 12, color: C.muted }}>
                  {user.role === "dokter" ? `Pasien: ${r.patient_username}` : `Dokter: dr. ${r.dokter_username}`}
                </div>
                {r.specialization && <div style={{ fontSize: 11, color: C.teal, marginTop: 2 }}>{r.specialization}</div>}
                <div style={{ marginTop: 6 }}>
                  <span style={{ background: r.status === "active" ? C.greenLight : "#f1f5f9", color: r.status === "active" ? "#166534" : C.muted, borderRadius: 6, padding: "2px 8px", fontSize: 11 }}>{r.status}</span>
                </div>
              </div>
            ))}
        </div>

        {activeRoom && (
          <div style={{ ...card, display: "flex", flexDirection: "column", height: 460, padding: 20 }}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 15, fontWeight: 700 }}> {activeRoom.topic}</div>
              <div style={{ fontSize: 12, color: C.muted }}>
                {user.role === "dokter" ? `Pasien: ${activeRoom.patient_username}` : `dr. ${activeRoom.dokter_username}`}
                {activeRoom.specialization && ` — ${activeRoom.specialization}`}
              </div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, marginBottom: 12, background: C.bg }}>
              {messages.length === 0 ? <p style={{ color: C.muted, fontSize: 12, textAlign: "center" }}>Belum ada pesan. Mulai percakapan!</p> :
                messages.map((m, i) => (
                  <div key={i} style={{ marginBottom: 10, textAlign: m.sender_username === user.username ? "right" : "left" }}>
                    <span style={{ display: "inline-block", background: m.sender_username === user.username ? C.teal : C.white, color: m.sender_username === user.username ? C.white : C.text, borderRadius: 10, padding: "8px 14px", fontSize: 13, maxWidth: "80%", border: `1px solid ${C.border}` }}>{m.message}</span>
                    <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{m.sender_username} · {new Date(m.timestamp).toLocaleTimeString("id-ID")}</div>
                  </div>
                ))}
            </div>
            <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
              <input style={{ ...input, flex: 1 }} placeholder="Ketik pesan..." value={chat} onChange={e => setChat(e.target.value)} />
              <button style={{ ...btnPrimary, width: "auto", padding: "10px 16px" }}>Kirim</button>
            </form>
            
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══ RESEP TAB ═══ */

const DRUG_CATALOG = {
  "Analgetik & Antipiretik": [
    { nama: "Paracetamol 500mg (Tablet)", dosis: "500mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Paracetamol Sirup 120mg/5ml", dosis: "5-10ml", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Paracetamol Drops 100mg/ml", dosis: "0.6-1.2ml", frekuensi: "3-4x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Ibuprofen 200mg (Tablet)", dosis: "200mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Ibuprofen 400mg (Tablet)", dosis: "400mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Ibuprofen Sirup 100mg/5ml", dosis: "5ml", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Asam Mefenamat 500mg (Kaplet)", dosis: "500mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Natrium Diklofenak 25mg (Tablet)", dosis: "25mg", frekuensi: "2-3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Natrium Diklofenak 50mg (Tablet)", dosis: "50mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Kalium Diklofenak 50mg (Tablet)", dosis: "50mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Meloxicam 7.5mg (Tablet)", dosis: "7.5mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Meloxicam 15mg (Tablet)", dosis: "15mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Piroxicam 10mg (Kapsul)", dosis: "10mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Piroxicam 20mg (Kapsul)", dosis: "20mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Ketoprofen 100mg (Tablet)", dosis: "100mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Ketorolac 10mg (Tablet)", dosis: "10mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Metamizole / Antalgin 500mg (Tablet)", dosis: "500mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Tramadol 50mg (Kapsul)", dosis: "50mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Allopurinol 100mg (Tablet)", dosis: "100mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Allopurinol 300mg (Tablet)", dosis: "300mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
  ],
  "Antibiotik": [
    { nama: "Amoxicillin 250mg (Kapsul)", dosis: "250mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Amoxicillin 500mg (Kaplet)", dosis: "500mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Amoxicillin Sirup Kering 125mg/5ml", dosis: "5ml", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Amoxicillin + Asam Klavulanat 625mg", dosis: "625mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Ampicillin 500mg (Kaplet)", dosis: "500mg", frekuensi: "4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Cefadroxil 500mg (Kapsul)", dosis: "500mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Cefadroxil Sirup Kering 125mg/5ml", dosis: "5ml", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Cefixime 100mg (Kapsul)", dosis: "100mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Cefixime 200mg (Kapsul)", dosis: "200mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Cefixime Sirup Kering 100mg/5ml", dosis: "5ml", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Ciprofloxacin 500mg (Tablet)", dosis: "500mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Levofloxacin 500mg (Tablet)", dosis: "500mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Ofloxacin 200mg (Tablet)", dosis: "200mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Azithromycin 500mg (Tablet)", dosis: "500mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Erythromycin 500mg (Kaplet)", dosis: "500mg", frekuensi: "4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Clarithromycin 500mg (Tablet)", dosis: "500mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Doxycycline 100mg (Kapsul)", dosis: "100mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Tetracycline 500mg (Kapsul)", dosis: "500mg", frekuensi: "4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Metronidazole 500mg (Tablet)", dosis: "500mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Cotrimoxazole 480mg (Tablet)", dosis: "480mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Clindamycin 150mg (Kapsul)", dosis: "150mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Clindamycin 300mg (Kapsul)", dosis: "300mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Chloramphenicol 250mg (Kapsul)", dosis: "250mg", frekuensi: "4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Thiamphenicol 500mg (Kapsul)", dosis: "500mg", frekuensi: "3x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
  ],
  "GIT 1 (Antasida & Pelindung Mukosa)": [
    { nama: "Antasida DOEN 200mg/200mg (Tablet Kunyah)", dosis: "1-2 tablet", frekuensi: "3-4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Antasida DOEN Suspensi", dosis: "5-10ml", frekuensi: "3-4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Sucralfate 500mg/5ml Suspensi", dosis: "10ml", frekuensi: "4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Sucralfate 500mg (Tablet)", dosis: "1 tablet", frekuensi: "4x sehari", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Rebamipide 100mg (Tablet)", dosis: "100mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 14 },
    { nama: "Simethicone / Disflatyl 40mg (Tablet)", dosis: "40mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
  ],
  "GIT 2 (H2 Blocker)": [
    { nama: "Ranitidine 150mg (Tablet)", dosis: "150mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Famotidine 20mg (Tablet)", dosis: "20mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Famotidine 40mg (Tablet)", dosis: "40mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Cimetidine 200mg (Tablet)", dosis: "200mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 14 },
  ],
  "GIT 3 (PPI)": [
    { nama: "Omeprazole 20mg (Kapsul)", dosis: "20mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Lansoprazole 30mg (Kapsul)", dosis: "30mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Pantoprazole 40mg (Tablet)", dosis: "40mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Esomeprazole 20mg (Tablet)", dosis: "20mg", frekuensi: "1x sehari", aturan_makan: "Sebelum makan", durasi_hari: 14 },
    { nama: "Esomeprazole 40mg (Tablet)", dosis: "40mg", frekuensi: "1x sehari", aturan_makan: "Sebelum makan", durasi_hari: 14 },
  ],
  "GIT 4 (Prokinetik, Antiemetik & Diare)": [
    { nama: "Domperidone 10mg (Tablet)", dosis: "10mg", frekuensi: "3x sehari", aturan_makan: "Sebelum makan", durasi_hari: 5 },
    { nama: "Domperidone Sirup 5mg/5ml", dosis: "5ml", frekuensi: "3x sehari", aturan_makan: "Sebelum makan", durasi_hari: 5 },
    { nama: "Metoclopramide 10mg (Tablet)", dosis: "10mg", frekuensi: "3x sehari", aturan_makan: "Sebelum makan", durasi_hari: 5 },
    { nama: "Ondansetron 4mg (Tablet)", dosis: "4mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 3 },
    { nama: "Ondansetron 8mg (Tablet)", dosis: "8mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 3 },
    { nama: "Hyoscine Butylbromide 10mg (Tablet)", dosis: "10mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Loperamide 2mg (Tablet)", dosis: "2mg", frekuensi: "sesuai kebutuhan", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Attapulgite 600mg (Tablet)", dosis: "2 tablet", frekuensi: "sesuai kebutuhan", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Lactulose Sirup", dosis: "15ml", frekuensi: "1x sehari (malam)", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "Bisacodyl 5mg (Tablet)", dosis: "5mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sebelum makan", durasi_hari: 3 },
  ],
  "ANTIHIS 1 (Generasi 1)": [
    { nama: "Chlorpheniramine Maleate / CTM 4mg", dosis: "4mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Diphenhydramine HCl 25mg (Kapsul)", dosis: "25mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Dexchlorpheniramine Maleate 2mg", dosis: "2mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Cyproheptadine 4mg (Tablet)", dosis: "4mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Dimenhydrinate 50mg (Tablet)", dosis: "50mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Promethazine 25mg (Tablet)", dosis: "25mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
  ],
  "ANTIHIS 2 (Generasi 2)": [
    { nama: "Cetirizine 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Cetirizine Sirup 5mg/5ml", dosis: "5ml", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Loratadine 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Desloratadine 5mg (Tablet)", dosis: "5mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Fexofenadine 120mg (Tablet)", dosis: "120mg", frekuensi: "1x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Levocetirizine 5mg (Tablet)", dosis: "5mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 7 },
  ],
  "Vitamin (Semua Vitamin)": [
    { nama: "Vitamin A 100.000 IU (Kapsul)", dosis: "100.000 IU", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Vitamin A 200.000 IU (Kapsul)", dosis: "200.000 IU", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Vitamin B1 / Thiamine 50mg (Tablet)", dosis: "50mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin B6 / Pyridoxine 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin B12 / Cyanocobalamin 50mcg", dosis: "50mcg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Mecobalamin 500mcg (Kapsul)", dosis: "500mcg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin B Complex (Tablet)", dosis: "1 tablet", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin C 50mg (Tablet)", dosis: "50mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin C 500mg (Tablet)", dosis: "500mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin D3 1000 IU (Tablet)", dosis: "1000 IU", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin D3 4000 IU (Tablet)", dosis: "4000 IU", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin E 100 IU (Kapsul Lunak)", dosis: "100 IU", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin E 400 IU (Kapsul Lunak)", dosis: "400 IU", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vitamin K1 / Phytomenadione 10mg", dosis: "10mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Asam Folat / Vit B9 400mcg (Tablet)", dosis: "400mcg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Multivitamin & Zinc Sirup", dosis: "5ml", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 14 },
    { nama: "Neurobion (saraf/kesemutan)", dosis: "1 tablet", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Imboost (imunitas)", dosis: "1 tablet", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 14 },
  ],
  "Obat Darah Tinggi (Antihipertensi)": [
    { nama: "Amlodipine 5mg (Tablet)", dosis: "5mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Amlodipine 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Nifedipine 10mg (Tablet)", dosis: "10mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Captopril 12.5mg (Tablet)", dosis: "12.5mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Captopril 25mg (Tablet)", dosis: "25mg", frekuensi: "2-3x sehari", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Captopril 50mg (Tablet)", dosis: "50mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Lisinopril 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Ramipril 5mg (Tablet)", dosis: "5mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Candesartan 8mg (Tablet)", dosis: "8mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Candesartan 16mg (Tablet)", dosis: "16mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Valsartan 80mg (Tablet)", dosis: "80mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Bisoprolol 2.5mg (Tablet)", dosis: "2.5mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Bisoprolol 5mg (Tablet)", dosis: "5mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Propranolol 10mg (Tablet)", dosis: "10mg", frekuensi: "3x sehari", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Furosemide 40mg (Tablet)", dosis: "40mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sesudah makan", durasi_hari: 14 },
    { nama: "Hydrochlorothiazide / HCT 25mg", dosis: "25mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Spironolactone 25mg (Tablet)", dosis: "25mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
  ],
  "Obat Gula (Antidiabetik)": [
    { nama: "Metformin 500mg (Tablet)", dosis: "500mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Metformin 850mg (Tablet)", dosis: "850mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Glimepiride 1mg (Tablet)", dosis: "1mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Glimepiride 2mg (Tablet)", dosis: "2mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Glimepiride 4mg (Tablet)", dosis: "4mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Glibenclamide 5mg (Tablet)", dosis: "5mg", frekuensi: "1x sehari (pagi)", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Gliclazide 80mg (Tablet)", dosis: "80mg", frekuensi: "1-2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Acarbose 50mg (Tablet)", dosis: "50mg", frekuensi: "3x sehari", aturan_makan: "Saat makan", durasi_hari: 30 },
    { nama: "Acarbose 100mg (Tablet)", dosis: "100mg", frekuensi: "3x sehari", aturan_makan: "Saat makan", durasi_hari: 30 },
    { nama: "Pioglitazone 15mg (Tablet)", dosis: "15mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Sitagliptin 100mg (Tablet)", dosis: "100mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Vildagliptin 50mg (Tablet)", dosis: "50mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
  ],
  "Obat Kolesterol (Antihiperlipidemia)": [
    { nama: "Simvastatin 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Simvastatin 20mg (Tablet)", dosis: "20mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Atorvastatin 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Atorvastatin 20mg (Tablet)", dosis: "20mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Atorvastatin 40mg (Tablet)", dosis: "40mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Rosuvastatin 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Rosuvastatin 20mg (Tablet)", dosis: "20mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Pravastatin 20mg (Tablet)", dosis: "20mg", frekuensi: "1x sehari (malam)", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Gemfibrozil 300mg (Kapsul)", dosis: "300mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 30 },
    { nama: "Fenofibrate 100mg (Kapsul)", dosis: "100mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Fenofibrate 300mg (Kapsul)", dosis: "300mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Ezetimibe 10mg (Tablet)", dosis: "10mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
  ],
  "ISPA - Batuk dan Pilek": [
    { nama: "Dextromethorphan (batuk kering)", dosis: "15mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "GG / Guaifenesin (batuk berdahak)", dosis: "100mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Acetylcysteine 200mg (batuk berdahak)", dosis: "200mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Ambroxol HCL 30mg (batuk berdahak)", dosis: "30mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Bromhexin 8mg (batuk berdahak)", dosis: "8mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "OBH Combi Sirup (batuk berdahak)", dosis: "5ml", frekuensi: "1-4x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Herbakof Sirup (batuk herbal)", dosis: "15ml", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Pseudoephedrin 30mg (pilek)", dosis: "30mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Lapisiv-T Tablet (batuk kering+pilek)", dosis: "1 tablet", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
  ],
  "Kepala dan Pusing": [
    { nama: "Saridon (pusing)", dosis: "1 tablet", frekuensi: "2-3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Paramex (pusing)", dosis: "1 tablet", frekuensi: "2-3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Naspro (pusing)", dosis: "2 tablet", frekuensi: "3-4x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Oskadon (pusing)", dosis: "1 tablet", frekuensi: "2-3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Betahistine 8mg (vertigo)", dosis: "8mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
  ],
  "Kulit & Kortikosteroid": [
    { nama: "Dexamethasone 0.5mg (Tablet)", dosis: "0.5mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Methylprednisolone 4mg (Tablet)", dosis: "4mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Prednisone 5mg (Tablet)", dosis: "5mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Hydrocortisone Krim 2.5%", dosis: "oles tipis", frekuensi: "2-3x sehari", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "Betamethasone Krim 0.1%", dosis: "oles tipis", frekuensi: "2x sehari", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "Ketoconazole 200mg (Tablet)", dosis: "200mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Ketoconazole Krim 2%", dosis: "oles tipis", frekuensi: "2x sehari", aturan_makan: "Bebas / Kapan saja", durasi_hari: 14 },
    { nama: "Acyclovir 400mg (Tablet)", dosis: "400mg", frekuensi: "5x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Acyclovir Krim 5%", dosis: "oles tipis", frekuensi: "4-5x sehari", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "Gentamicin Salep Kulit 0.1%", dosis: "oles tipis", frekuensi: "3x sehari", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "Bio Placenton (luka bakar/air panas)", dosis: "salep", frekuensi: "3-4x sehari", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "Skabimite Krim 5% (scabies)", dosis: "krim 5%", frekuensi: "1x sehari malam", aturan_makan: "Bebas / Kapan saja", durasi_hari: 3 },
  ],
  "Mata": [
    { nama: "Air Mata Buatan (mata kering/berair)", dosis: "tetes mata", frekuensi: "3-4x sehari 1-2 tetes", aturan_makan: "Bebas / Kapan saja", durasi_hari: 14 },
    { nama: "Dexametason Tetes (mata merah)", dosis: "tetes mata", frekuensi: "3x sehari 1-2 tetes", aturan_makan: "Bebas / Kapan saja", durasi_hari: 5 },
    { nama: "Chloramphenicol Salep Mata 1%", dosis: "oles mata", frekuensi: "3x sehari", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "Catarlent (katarak/kabur)", dosis: "tetes mata", frekuensi: "3x sehari 1-2 tetes", aturan_makan: "Bebas / Kapan saja", durasi_hari: 30 },
  ],
  "Tenggorokan, Hidung & Telinga": [
    { nama: "Silex Sirup (batuk radang)", dosis: "15ml", frekuensi: "3-4x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "FG Troches (nyeri tenggorokan)", dosis: "1 tablet hisap", frekuensi: "3-4x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Antibiotik Tetes Telinga (cairan bau)", dosis: "tetes telinga", frekuensi: "3x sehari 2-3 tetes", aturan_makan: "Bebas / Kapan saja", durasi_hari: 7 },
    { nama: "H2O2 3% (kotoran telinga)", dosis: "tetes telinga", frekuensi: "2x sehari 2-3 tetes", aturan_makan: "Bebas / Kapan saja", durasi_hari: 5 },
  ],
  "Paru dan Pernapasan": [
    { nama: "Salbutamol 2mg (Tablet)", dosis: "2mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Salbutamol 4mg (Tablet)", dosis: "4mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Aminophylline 200mg (Tablet)", dosis: "200mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
  ],
  "Gigi, Mulut & Kewanitaan": [
    { nama: "Farsifen Plus (gigi sakit)", dosis: "1 tablet", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Albothyl (sariawan)", dosis: "tetes", frekuensi: "3x sehari oles", aturan_makan: "Bebas / Kapan saja", durasi_hari: 5 },
    { nama: "Ambeven (wasir ambeyen)", dosis: "1 tablet", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
    { nama: "Ardium (benjolan anus)", dosis: "500mg", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 7 },
  ],
  "Cacingan & Antiparasit": [
    { nama: "Pirantel Pamoat 125mg (Tablet)", dosis: "2 tablet", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 1 },
    { nama: "Albendazole 400mg (Tablet)", dosis: "400mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 1 },
    { nama: "Mebendazole 500mg (Tablet)", dosis: "500mg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 1 },
  ],
  "Kesehatan Anak (Bayi, Balita & 6-12 th)": [
    { nama: "Paracetamol Sirup 120mg/5ml", dosis: "5ml sesuai BB", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Ambroxol Sirup 15mg/5ml", dosis: "5ml", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 5 },
    { nama: "Zinkid Sirup (diare anak)", dosis: "5ml", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 10 },
    { nama: "Lacto-B (pencernaan anak)", dosis: "1 sachet", frekuensi: "2x sehari", aturan_makan: "Saat makan", durasi_hari: 7 },
    { nama: "Oralit Anak", dosis: "50-100ml", frekuensi: "setiap BAB cair", aturan_makan: "Bebas / Kapan saja", durasi_hari: 3 },
  ],
  "Ibu Hamil dan Menyusui": [
    { nama: "Paracetamol 500mg (hamil)", dosis: "500mg", frekuensi: "3x sehari", aturan_makan: "Sesudah makan", durasi_hari: 3 },
    { nama: "Ranitidin 150mg (maag hamil)", dosis: "150mg", frekuensi: "2x sehari", aturan_makan: "Sebelum makan", durasi_hari: 7 },
    { nama: "Folamil Genio (vitamin hamil)", dosis: "1 tablet", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Asam Folat 400mcg (hamil)", dosis: "400mcg", frekuensi: "1x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
    { nama: "Mom Uung (booster ASI)", dosis: "2 kapsul", frekuensi: "2x sehari", aturan_makan: "Sesudah makan", durasi_hari: 30 },
  ],
};

function ResepTab({ user, token }) {
  const [reseps, setReseps] = useState([]);
  const [form, setForm] = useState({ patient_username: "", diagnosa: "", nama_obat: "", dosis: "", frekuensi: "", aturan_makan: "Sesudah makan", durasi_hari: 3 });
  const [obatList, setObatList] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({ nama_obat: "", dosis: "", frekuensi: "", aturan_makan: "Sesudah makan", durasi_hari: 3, catatan: "", status: "masuk" });
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [loading, setLoading] = useState(false);

  const isFarmasi = user.role === "farmasi" || user.role === "admin";

  useEffect(() => {
    if (user.role === "pasien") load(user.username);
    else if (isFarmasi) loadAll(filterStatus);
  }, [user.username, user.role, filterStatus]);

  async function load(u) {
    try { const r = await api.getPrescriptions(u); setReseps(Array.isArray(r) ? r : []); setErr(""); }
    catch (e) { setErr(e.message); setReseps([]); }
  }

  async function loadAll(st = "") {
    try { const r = await api.getAllPrescriptions(st); setReseps(Array.isArray(r) ? r : []); setErr(""); }
    catch (e) { setErr(e.message); setReseps([]); }
  }

  function pilihObat(nama) {
    const list = DRUG_CATALOG[form.diagnosa] || [];
    const obat = list.find(o => o.nama === nama);
    if (obat) setForm(f => ({ ...f, nama_obat: obat.nama, dosis: obat.dosis, frekuensi: obat.frekuensi, aturan_makan: obat.aturan_makan || 'Sesudah makan', durasi_hari: obat.durasi_hari }));
    else setForm(f => ({ ...f, nama_obat: nama }));
  }

  function tambahObat() {
    if (!form.nama_obat || !form.dosis || !form.frekuensi) return;
    setObatList(prev => [...prev, {
      nama_obat: form.nama_obat,
      dosis: form.dosis,
      frekuensi: form.frekuensi,
      aturan_makan: form.aturan_makan || "Sesudah makan",
      durasi_hari: parseInt(form.durasi_hari) || 3,
    }]);
    setForm(f => ({ ...f, diagnosa: "", nama_obat: "", dosis: "", frekuensi: "", aturan_makan: "Sesudah makan", durasi_hari: 3 }));
  }

  function hapusObat(idx) { setObatList(prev => prev.filter((_, i) => i !== idx)); }

  async function handleCreate(e) {
    e.preventDefault(); setErr(""); setMsg(""); setLoading(true);
    const currentObat = form.nama_obat ? [{
      nama_obat: form.nama_obat,
      dosis: form.dosis,
      frekuensi: form.frekuensi || "3x sehari",
      aturan_makan: form.aturan_makan || "Sesudah makan",
      durasi_hari: parseInt(form.durasi_hari) || 3,
    }] : [];
    const allObat = [...obatList, ...currentObat];
    if (allObat.length === 0) { setErr("Pilih minimal 1 obat."); setLoading(false); return; }
    const grupId = "GRP-" + Date.now();
    try {
      for (const obat of allObat) {
        await api.createPrescription({
          patient_username: form.patient_username,
          dokter_username: user.username,
          grup_resep: grupId,
          ...obat,
        }, token);
      }
      setMsg("" + allObat.length + " obat dalam 1 resep dikirim ke Farmasi untuk diracik (" + form.patient_username + ")");
      load(form.patient_username);
      setObatList([]);
      setForm({ patient_username: form.patient_username, diagnosa: "", nama_obat: "", dosis: "", frekuensi: "", aturan_makan: "Sesudah makan", durasi_hari: 3 });
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  function startEdit(r) {
    setEditId(r.id);
    setEditForm({
      nama_obat: r.nama_obat || "",
      dosis: r.dosis || "",
      frekuensi: r.frekuensi || "",
      aturan_makan: r.aturan_makan || "Sesudah makan",
      durasi_hari: r.durasi_hari || 3,
      catatan: r.catatan || "",
      status: r.status || "masuk",
    });
  }

  async function handleSaveEdit(id) {
    setErr(""); setMsg("");
    try {
      await api.updatePrescription(id, { ...editForm, durasi_hari: parseInt(editForm.durasi_hari) || 3 }, token);
      setMsg("Resep berhasil diperbarui!");
      setEditId(null);
      if (isFarmasi) loadAll(filterStatus);
      else if (form.patient_username) load(form.patient_username);
    } catch (e) { setErr(e.message); }
  }

  async function handleChangeGroupStatus(items, status) {
    setErr(""); setMsg("");
    try {
      for (const item of items) {
        if (item.status !== status) {
          await api.updatePrescriptionStatus(item.id, status, token);
        }
      }
      const label = status === "diracik" ? "Sedang Diracik" : status === "diterima" ? "Sudah Diterima Pasien" : status;
      setMsg(`Semua obat pasien diperbarui ke status: ${label}`);
      if (isFarmasi) loadAll(filterStatus);
    } catch (e) { setErr(e.message); }
  }

  // Kelompokkan resep per pasien & kunjungan (grup_resep atau tanggal)
  const groupedReseps = Object.values(
    reseps.reduce((acc, r) => {
      const tgl = r.waktu ? String(r.waktu).slice(0, 10) : "";
      const key = r.grup_resep ? `${r.patient_username}__${r.grup_resep}` : `${r.patient_username}__${r.dokter_username}__${tgl}`;
      if (!acc[key]) {
        acc[key] = {
          key,
          patient_username: r.patient_username,
          dokter_username: r.dokter_username,
          waktu: r.waktu,
          items: [],
        };
      }
      acc[key].items.push(r);
      return acc;
    }, {})
  );

  const selectStyle = { width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 14, background: C.white, outline: "none", boxSizing: "border-box" };
  const obatKatalog = DRUG_CATALOG[form.diagnosa] || [];

  const statusBadge = (st) => {
    const s = (st || "masuk").toLowerCase();
    if (s === "diterima") return { bg: "#D1FAE5", color: "#166534", text: "Sudah Diterima" };
    if (s === "diracik" || s === "disiapkan") return { bg: "#DBEAFE", color: "#0369A1", text: "Sedang Diracik" };
    return { bg: "#FEF3C7", color: "#92400E", text: "Menunggu Diracik" };
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18 }}>Resep Digital</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: C.muted }}>
            {isFarmasi ? "Daftar resep dikelompokkan per pasien (lengkap dengan dosis, frekuensi, dan aturan makan)." : "Formularium Nasional RS — dikelompokkan per diagnosa."}
          </p>
        </div>
        {isFarmasi && (
          <button onClick={() => loadAll(filterStatus)} style={{ ...btnSecondary, padding: "8px 14px" }}>Refresh</button>
        )}
      </div>
      <Alert type="error" msg={err} /><Alert type="success" msg={msg} />

      {user.role === "dokter" && (
        <div style={card}>
          <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>Buat Resep Digital</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <div><label style={label}>Username Pasien</label>
                <input style={input} value={form.patient_username}
                  onChange={e => { setForm({ ...form, patient_username: e.target.value }); if (e.target.value.length > 2) load(e.target.value); }}
                  placeholder="Username pasien" required /></div>
              <div><label style={label}>Kelompok Diagnosa</label>
                <select style={selectStyle} value={form.diagnosa}
                  onChange={e => setForm({ ...form, diagnosa: e.target.value, nama_obat: "", dosis: "", frekuensi: "", durasi_hari: 3 })} required={obatList.length === 0}>
                  <option value="">— Pilih diagnosa —</option>
                  {Object.keys(DRUG_CATALOG).map(k => <option key={k} value={k}>{k}</option>)}
                </select></div>
              <div><label style={label}>Nama Obat</label>
                <select style={selectStyle} value={form.nama_obat} onChange={e => pilihObat(e.target.value)} required={obatList.length === 0} disabled={!form.diagnosa}>
                  <option value="">— Pilih obat —</option>
                  {obatKatalog.map(o => <option key={o.nama} value={o.nama}>{o.nama} ({o.dosis})</option>)}
                </select></div>
              <div><label style={label}>Dosis</label>
                <input style={input} value={form.dosis} onChange={e => setForm({ ...form, dosis: e.target.value })} placeholder="mis. 500mg" required={obatList.length === 0} /></div>
              <div><label style={label}>Frekuensi</label>
                <select style={selectStyle} value={form.frekuensi} onChange={e => setForm({ ...form, frekuensi: e.target.value })} required={obatList.length === 0}>
                  <option value="">— Pilih frekuensi —</option>
                  <option>1x sehari</option><option>2x sehari</option><option>3x sehari</option><option>4x sehari</option>
                  <option>1x sehari (pagi)</option><option>1x sehari (malam)</option>
                  <option>sesuai kebutuhan</option>
                  {form.frekuensi && !["1x sehari","2x sehari","3x sehari","4x sehari","1x sehari (pagi)","1x sehari (malam)","sesuai kebutuhan"].includes(form.frekuensi) && <option>{form.frekuensi}</option>}
                </select></div>
              <div><label style={label}>Aturan Makan</label>
                <select style={selectStyle} value={form.aturan_makan} onChange={e => setForm({ ...form, aturan_makan: e.target.value })}>
                  <option value="Sesudah makan">Sesudah makan</option>
                  <option value="Sebelum makan">Sebelum makan</option>
                  <option value="Saat makan">Saat makan</option>
                  <option value="Bebas / Kapan saja">Bebas / Kapan saja</option>
                </select></div>
              <div><label style={label}>Durasi (hari)</label>
                <input style={input} type="number" min="1" max="90" value={form.durasi_hari}
                  onChange={e => setForm({ ...form, durasi_hari: e.target.value })} required /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
              <button type="button" onClick={tambahObat} style={{ ...btnSecondary, padding: "10px 20px" }}>+ Tambah Obat</button>
              <button style={{ ...btnPrimary, width: "auto", padding: "10px 28px" }} disabled={loading}>
                {loading ? "Menyimpan..." : `Kirim ke Farmasi (${obatList.length + (form.nama_obat ? 1 : 0)} obat)`}
              </button>
            </div>
            {obatList.length > 0 && (
              <div style={{ background: "#F0FDF4", borderRadius: 8, padding: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Daftar obat dalam resep:</div>
                {obatList.map((o, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0", borderBottom: "1px solid #D5ECEA" }}>
                    <span><b>{o.nama_obat}</b> — {o.dosis} · {o.frekuensi} ({o.aturan_makan}) · {o.durasi_hari} hari</span>
                    <button type="button" onClick={() => hapusObat(i)} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer" }}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      )}

      <div style={card}>
        {isFarmasi ? (
          <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>Filter Proses:</span>
            {[
              { k: "", l: "Semua" },
              { k: "masuk", l: "Baru Masuk" },
              { k: "diracik", l: "Sedang Diracik" },
              { k: "diterima", l: "Sudah Diterima" },
            ].map(st => (
              <button key={st.k || "all"} onClick={() => setFilterStatus(st.k)}
                style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${filterStatus === st.k ? C.teal : C.border}`,
                  background: filterStatus === st.k ? C.tealLight : C.white, color: filterStatus === st.k ? C.tealDark : C.text,
                  fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                {st.l}
              </button>
            ))}
          </div>
        ) : user.role === "dokter" ? (
          <div style={{ marginBottom: 12 }}>
            <input style={{ ...input }} placeholder="Cari resep berdasarkan username pasien..."
              onChange={e => { if (e.target.value.length > 2) load(e.target.value); }} />
          </div>
        ) : null}

        {groupedReseps.length === 0
          ? <p style={{ color: C.muted, fontSize: 13, textAlign: "center", padding: 20 }}>
              {user.role === "pasien" ? "Belum ada resep untukmu." : "Belum ada data resep."}
            </p>
          : groupedReseps.map(grp => {
              const allDone = grp.items.every(i => i.status === "diterima");
              const hasMasuk = grp.items.some(i => i.status === "masuk");
              const groupStatus = allDone ? "diterima" : grp.items.some(i => i.status === "diracik" || i.status === "disiapkan") ? "diracik" : "masuk";
              const badge = statusBadge(groupStatus);

              return (
                <div key={grp.key} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 18, marginBottom: 14, background: "#F7FCFC" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingBottom: 12, borderBottom: `1px solid ${C.border}`, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: C.text }}>
                        Pasien: {grp.patient_username} <span style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>· {grp.items.length} Obat</span>
                      </div>
                      <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                        Dokter: <b>{grp.dokter_username}</b> · {grp.waktu ? new Date(grp.waktu).toLocaleString("id-ID") : ""}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: badge.bg, color: badge.color, fontWeight: 600 }}>
                        {badge.text}
                      </span>
                      {isFarmasi && hasMasuk && (
                        <button onClick={() => handleChangeGroupStatus(grp.items, "diracik")}
                          style={{ padding: "6px 12px", fontSize: 12, borderRadius: 8, border: "none", background: "#E0F2FE", color: "#0369A1", fontWeight: 600, cursor: "pointer" }}>
                          Mulai Racik Semua
                        </button>
                      )}
                      {isFarmasi && !allDone && (
                        <button onClick={() => handleChangeGroupStatus(grp.items, "diterima")}
                          style={{ padding: "6px 12px", fontSize: 12, borderRadius: 8, border: "none", background: C.green, color: C.white, fontWeight: 600, cursor: "pointer" }}>
                          Serahkan Semua
                        </button>
                      )}
                    </div>
                  </div>

                  {grp.items.map((r, idx) => {
                    const isEditing = editId === r.id;
                    const itemBadge = statusBadge(r.status);
                    return (
                      <div key={r.id} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: 12, marginBottom: idx < grp.items.length - 1 ? 8 : 0 }}>
                        {isEditing ? (
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Edit Obat #{idx + 1}</div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                              <div><label style={label}>Nama Obat</label>
                                <input style={input} value={editForm.nama_obat} onChange={e => setEditForm({ ...editForm, nama_obat: e.target.value })} /></div>
                              <div><label style={label}>Dosis</label>
                                <input style={input} value={editForm.dosis} onChange={e => setEditForm({ ...editForm, dosis: e.target.value })} /></div>
                              <div><label style={label}>Frekuensi</label>
                                <input style={input} value={editForm.frekuensi} onChange={e => setEditForm({ ...editForm, frekuensi: e.target.value })} /></div>
                              <div><label style={label}>Aturan Makan</label>
                                <select style={selectStyle} value={editForm.aturan_makan} onChange={e => setEditForm({ ...editForm, aturan_makan: e.target.value })}>
                                  <option value="Sesudah makan">Sesudah makan</option>
                                  <option value="Sebelum makan">Sebelum makan</option>
                                  <option value="Saat makan">Saat makan</option>
                                  <option value="Bebas / Kapan saja">Bebas / Kapan saja</option>
                                </select></div>
                              <div><label style={label}>Durasi (hari)</label>
                                <input style={input} type="number" min="1" value={editForm.durasi_hari} onChange={e => setEditForm({ ...editForm, durasi_hari: e.target.value })} /></div>
                              <div><label style={label}>Status Proses</label>
                                <select style={selectStyle} value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                                  <option value="masuk"> Resep Baru (Masuk)</option>
                                  <option value="diracik">Sedang Diracik</option>
                                  <option value="diterima">Sudah Diterima</option>
                                </select></div>
                              <div style={{ gridColumn: "1 / -1" }}><label style={label}>Catatan Farmasi</label>
                                <input style={input} value={editForm.catatan} onChange={e => setEditForm({ ...editForm, catatan: e.target.value })} placeholder="Catatan tambahan..." /></div>
                            </div>
                            <div style={{ display: "flex", gap: 8 }}>
                              <button onClick={() => handleSaveEdit(r.id)} style={{ ...btnPrimary, width: "auto", padding: "7px 16px" }}>Simpan</button>
                              <button onClick={() => setEditId(null)} style={{ ...btnSecondary, padding: "7px 14px" }}>Batal</button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 700 }}>
                                {idx + 1}. {r.nama_obat}
                              </div>
                              <div style={{ fontSize: 13, color: C.text, marginTop: 3 }}>
                                Dosis: <b>{r.dosis}</b> · Frekuensi: <b>{r.frekuensi}</b> · <span style={{ color: C.tealDark, fontWeight: 600 }}>{r.aturan_makan || "Sesudah makan"}</span> · {r.durasi_hari} hari
                              </div>
                              {r.catatan && <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Catatan: {r.catatan}</div>}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 12, background: itemBadge.bg, color: itemBadge.color, fontWeight: 600 }}>
                                {itemBadge.text}
                              </span>
                              {isFarmasi && (
                                <button onClick={() => startEdit(r)} style={{ ...btnSecondary, padding: "4px 10px", fontSize: 12 }}>Edit</button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })
        }
      </div>
    </div>
  );
}

const PHARMACY_GROUPS = Array.from(new Set([
  "Analgetik & Antipiretik",
  "Antibiotik",
  "GIT 1 (Antasida & Pelindung Mukosa)",
  "GIT 2 (H2 Blocker)",
  "GIT 3 (PPI)",
  "GIT 4 (Prokinetik, Antiemetik & Diare)",
  "ANTIHIS 1 (Generasi 1)",
  "ANTIHIS 2 (Generasi 2)",
  "Vitamin (Semua Vitamin)",
  "Obat Darah Tinggi (Antihipertensi)",
  "Obat Gula (Antidiabetik)",
  "Obat Kolesterol (Antihiperlipidemia)",
  "Obat Generik (Kortikosteroid, Pernapasan & Lainnya)",
  ...Object.keys(DRUG_CATALOG),
  "Lainnya",
]));

function StokObatTab({ token }) {
  const [obats, setObats] = useState([]);
  const [filterJenis, setFilterJenis] = useState("");
  const [form, setForm] = useState({ jenis_obat: PHARMACY_GROUPS[0], nama_obat: "", stok: 10, satuan: "strip", expired_date: "2027-12-31" });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);

  useEffect(() => { loadObats(); }, [filterJenis]);

  async function loadObats() {
    try {
      const data = await api.getMedicines(filterJenis);
      setObats(Array.isArray(data) ? data : []);
      setErr("");
    } catch (e) { setErr(e.message); }
  }

  async function handleSubmit(e) {
    e.preventDefault(); setErr(""); setMsg(""); setLoading(true);
    try {
      const payload = { ...form, stok: parseInt(form.stok) || 0 };
      if (editId) {
        await api.updateMedicine(editId, payload, token);
        setMsg("Data obat berhasil diperbarui!");
        setEditId(null);
      } else {
        await api.addMedicine(payload, token);
        setMsg("Obat baru berhasil ditambahkan ke stok!");
      }
      setForm({ jenis_obat: form.jenis_obat, nama_obat: "", stok: 10, satuan: "strip", expired_date: "2027-12-31" });
      loadObats();
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }

  async function adjustStok(o, delta) {
    try {
      await api.updateMedicine(o.id, { stok: Math.max(0, (o.stok || 0) + delta) }, token);
      loadObats();
    } catch (e) { setErr(e.message); }
  }

  async function handleDelete(id) {
    try {
      await api.deleteMedicine(id, token);
      setMsg("Hapus Obat dihapus dari daftar.");
      loadObats();
    } catch (e) { setErr(e.message); }
  }

  function startEdit(o) {
    setEditId(o.id);
    setForm({ jenis_obat: o.jenis_obat, nama_obat: o.nama_obat, stok: o.stok, satuan: o.satuan, expired_date: o.expired_date || "2027-12-31" });
  }

  const selectStyle = { width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 14, background: C.white, outline: "none", boxSizing: "border-box" };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18 }}>Kelola Stok & Penggolongan Obat (FEFO)</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: C.muted }}>Penggolongan sesuai kelompok diagnosa, stok per strip / botol / pil, dan rekomendasi keluar duluan berdasarkan Expired Date.</p>
        </div>
      </div>
      <Alert type="error" msg={err} /><Alert type="success" msg={msg} />

      <div style={card}>
        <h3 style={{ margin: "0 0 16px", fontSize: 16 }}>{editId ? "Edit Data Obat" : "Tambah Data Obat"}</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <div>
              <label style={label}>Golongan / Kelompok Diagnosa</label>
              <select style={selectStyle} value={form.jenis_obat} onChange={e => setForm({ ...form, jenis_obat: e.target.value })}>
                {PHARMACY_GROUPS.map(j => <option key={j} value={j}>{j}</option>)}
              </select>
            </div>
            <div>
              <label style={label}>Nama Obat</label>
              <input style={input} value={form.nama_obat} onChange={e => setForm({ ...form, nama_obat: e.target.value })} placeholder="mis. Paracetamol 500mg" required />
            </div>
            <div>
              <label style={label}>Jumlah Stok</label>
              <input style={input} type="number" min="0" value={form.stok} onChange={e => setForm({ ...form, stok: e.target.value })} required />
            </div>
            <div>
              <label style={label}>Satuan Stok</label>
              <select style={selectStyle} value={form.satuan} onChange={e => setForm({ ...form, satuan: e.target.value })}>
                <option value="strip">Per Strip</option>
                <option value="botol">Per Botol</option>
                <option value="pil">Per Pil</option>
              </select>
            </div>
            <div>
              <label style={label}>Expired Date (Tanggal Kadaluarsa)</label>
              <input style={input} type="date" value={form.expired_date} onChange={e => setForm({ ...form, expired_date: e.target.value })} required />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={{ ...btnPrimary, width: "auto", padding: "10px 24px" }} disabled={loading}>
              {loading ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Tambah Obat"}
            </button>
            {editId && (
              <button type="button" onClick={() => { setEditId(null); setForm({ jenis_obat: PHARMACY_GROUPS[0], nama_obat: "", stok: 10, satuan: "strip", expired_date: "2027-12-31" }); }}
                style={{ ...btnSecondary, padding: "10px 18px" }}>Batal</button>
            )}
          </div>
        </form>
      </div>

      <div style={card}>
        <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.muted }}>Filter Golongan Diagnosa:</span>
            <select style={{ ...selectStyle, width: "auto", minWidth: 240 }} value={filterJenis} onChange={e => setFilterJenis(e.target.value)}>
              <option value="">Semua Golongan Obat</option>
              {PHARMACY_GROUPS.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <span style={{ fontSize: 12, color: C.tealDark, fontWeight: 600 }}>Urutan FEFO: Expired Date terdekat</span>
        </div>

        {obats.length === 0 ? (
          <p style={{ color: C.muted, fontSize: 13, textAlign: "center", padding: 20 }}>Belum ada data obat untuk kelompok diagnosa ini.</p>
        ) : (
          obats.map(o => {
            const isExpired = o.sisa_hari_expired <= 0;
            const nearExpired = o.sisa_hari_expired > 0 && o.sisa_hari_expired <= 60;
            return (
              <div key={o.id} style={{ border: `1px solid ${o.prioritas_keluar ? C.teal : C.border}`, background: o.prioritas_keluar ? "#F0FDFA" : C.white, borderRadius: 10, padding: 14, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    <span style={{ fontSize: 11, background: C.tealLight, color: C.tealDark, padding: "2px 8px", borderRadius: 12, fontWeight: 600 }}>{o.jenis_obat}</span>
                    {o.prioritas_keluar && !isExpired && (
                      <span style={{ fontSize: 11, background: "#FEF3C7", color: "#92400E", padding: "2px 8px", borderRadius: 12, fontWeight: 700 }}>Prioritas Keluar Duluan (FEFO)</span>
                    )}
                    {isExpired && (
                      <span style={{ fontSize: 11, background: C.redLight, color: C.red, padding: "2px 8px", borderRadius: 12, fontWeight: 700 }}>Kadaluarsa</span>
                    )}
                    {nearExpired && (
                      <span style={{ fontSize: 11, background: "#FFEDD5", color: "#9A3412", padding: "2px 8px", borderRadius: 12, fontWeight: 700 }}>Segera Expired ({o.sisa_hari_expired} hari)</span>
                    )}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>{o.nama_obat}</div>
                  <div style={{ fontSize: 13, color: o.stok <= 5 ? C.red : C.muted, marginTop: 2 }}>
                    Stok: <b>{o.stok} {o.satuan}</b> {o.stok <= 5 && "(Stok menipis)"} · Expired: <b>{o.expired_date}</b>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <button onClick={() => adjustStok(o, -1)} style={{ ...btnSecondary, padding: "5px 10px", fontSize: 13 }}>−1</button>
                  <button onClick={() => adjustStok(o, 1)} style={{ ...btnSecondary, padding: "5px 10px", fontSize: 13 }}>+1</button>
                  <button onClick={() => startEdit(o)} style={{ ...btnSecondary, padding: "5px 10px", fontSize: 12 }}>Edit</button>
                  <button onClick={() => handleDelete(o.id)} style={{ padding: "5px 10px", fontSize: 12, borderRadius: 6, border: "none", background: C.redLight, color: C.red, fontWeight: 600, cursor: "pointer" }}>Hapus</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}


function AdminTab({ user }) {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [health, setHealth] = useState([]);
  const [searchLog, setSearchLog] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
      const [u, l, h] = await Promise.all([
        api.getAllUsers().catch(() => []),
        api.getAuditLogs().catch(() => []),
        api.checkAllServicesHealth().catch(() => []),
      ]);
      setUsers(Array.isArray(u) ? u : []);
      setLogs(Array.isArray(l) ? l : []);
      setHealth(Array.isArray(h) ? h : []);
      setErr("");
    } catch (e) { setErr(e.message); }
  }

  async function handleRoleChange(username, newRole) {
    try {
      await api.updateUserAdmin(username, { role: newRole });
      setMsg(`Role ${username} diubah menjadi ${newRole}`);
      loadAll();
    } catch (e) { setErr(e.message); }
  }

  async function handleDeleteUser(username) {
    if (username === user.username) { setErr("Tidak bisa menghapus akun sendiri."); return; }
    try {
      await api.deleteUserAdmin(username);
      setMsg(`Hapus Akun ${username} dihapus.`);
      loadAll();
    } catch (e) { setErr(e.message); }
  }

  const filteredUsers = users.filter(u => !roleFilter || u.role === roleFilter);
  const filteredLogs = logs.filter(l => {
    const q = searchLog.toLowerCase();
    return !q || JSON.stringify(l).toLowerCase().includes(q);
  }).slice(0, 50);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18 }}>Panel Administrator & Audit Keamanan</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: C.muted }}>Manajemen pengguna, kontrol akses (RBAC), monitoring microservice, dan Audit Trail.</p>
        </div>
        <button onClick={loadAll} style={btnSecondary}>Refresh</button>
      </div>
      <Alert type="error" msg={err} /><Alert type="success" msg={msg} />

      <div style={card}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Monitoring Kesehatan Layanan (M1–M4)</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          {health.map(h => (
            <div key={h.code} style={{ border: `1px solid ${h.ok ? C.border : C.red}`, borderRadius: 10, padding: 14, background: h.ok ? "#f8fafc" : C.redLight }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <b style={{ fontSize: 14 }}>{h.code} · {h.name}</b>
                <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 12, background: h.ok ? C.greenLight : C.redLight, color: h.ok ? C.green : C.red }}>
                  {h.ok ? "HEALTHY" : "DOWN"}
                </span>
              </div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>
                Response time: <b>{h.ok ? `${h.ms} ms` : "Timeout"}</b>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>Manajemen Pengguna ({filteredUsers.length})</h3>
          <div style={{ display: "flex", gap: 6 }}>
            {["", "pasien", "dokter", "farmasi", "admin"].map(r => (
              <button key={r || "all"} onClick={() => setRoleFilter(r)}
                style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${roleFilter === r ? C.teal : C.border}`,
                  background: roleFilter === r ? C.tealLight : C.white, color: roleFilter === r ? C.tealDark : C.text,
                  fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                {r === "" ? "Semua" : r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#F7FCFC", textAlign: "left", borderBottom: `1px solid ${C.border}` }}>
                <th style={{ padding: "10px 12px" }}>Username</th>
                <th style={{ padding: "10px 12px" }}>Role</th>
                <th style={{ padding: "10px 12px" }}>Spesialisasi</th>
                <th style={{ padding: "10px 12px", textAlign: "right" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.username} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "10px 12px", fontWeight: 600 }}>{u.username}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <select value={u.role} onChange={e => handleRoleChange(u.username, e.target.value)}
                      style={{ padding: "4px 8px", borderRadius: 6, border: `1px solid ${C.border}`, fontSize: 12 }}>
                      <option value="pasien">pasien</option>
                      <option value="dokter">dokter</option>
                      <option value="farmasi">farmasi</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td style={{ padding: "10px 12px", color: C.muted }}>{u.specialization || "—"}</td>
                  <td style={{ padding: "10px 12px", textAlign: "right" }}>
                    {u.username !== user.username && (
                      <button onClick={() => handleDeleteUser(u.username)}
                        style={{ padding: "4px 10px", fontSize: 12, borderRadius: 6, border: "none", background: C.redLight, color: C.red, fontWeight: 600, cursor: "pointer" }}>
                        Hapus
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>Log Audit Keamanan (50 Terbaru)</h3>
          <input style={{ ...input, width: 260 }} placeholder="Cari log (username / aksi)..."
            value={searchLog} onChange={e => setSearchLog(e.target.value)} />
        </div>
        <div style={{ overflowX: "auto", maxHeight: 340, overflowY: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#F7FCFC", textAlign: "left", borderBottom: `1px solid ${C.border}` }}>
                <th style={{ padding: "8px 10px" }}>Waktu</th>
                <th style={{ padding: "8px 10px" }}>User</th>
                <th style={{ padding: "8px 10px" }}>Aksi / Event</th>
                <th style={{ padding: "8px 10px" }}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr><td colSpan="4" style={{ padding: 16, textAlign: "center", color: C.muted }}>Belum ada log audit.</td></tr>
              ) : filteredLogs.map((l, i) => (
                <tr key={l.id || i} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "8px 10px", color: C.muted, whiteSpace: "nowrap" }}>{l.timestamp || l.waktu || l.created_at || "—"}</td>
                  <td style={{ padding: "8px 10px", fontWeight: 600 }}>{l.username || l.actor || "system"}</td>
                  <td style={{ padding: "8px 10px" }}>
                    <span style={{ padding: "2px 8px", borderRadius: 10, background: C.blueLight, color: C.blue, fontWeight: 600 }}>
                      {l.action || l.aksi || l.event || "EVENT"}
                    </span>
                  </td>
                  <td style={{ padding: "8px 10px", color: C.text }}>{l.detail || l.description || l.status || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    try { const u = JSON.parse(localStorage.getItem("mc_user")); return (u && u.username) ? u : null; } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem("mc_token") || "");
  const [page, setPage] = useState("login");

  function handleLogin(u, t) {
    setUser(u); setToken(t);
    localStorage.setItem("mc_user", JSON.stringify(u));
    localStorage.setItem("mc_token", t);
  }

  function handleLogout() {
    setUser(null); setToken("");
    localStorage.removeItem("mc_user");
    localStorage.removeItem("mc_token");
    setPage("login");
  }

  if (!user) {
    return page === "register"
      ? <RegisterPage onLogin={handleLogin} onGoLogin={() => setPage("login")} />
      : <LoginPage onLogin={handleLogin} onGoRegister={() => setPage("register")} />;
  }

  return <Dashboard user={user} token={token} onLogout={handleLogout} />;
}


export default App;
