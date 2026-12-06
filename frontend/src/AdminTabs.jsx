import { useState, useEffect } from "react";
import * as api from "./api";

const C = {
  teal: "#0d9488", tealLight: "#ccfbf1", tealDark: "#0f766e",
  white: "#ffffff", text: "#1e293b", muted: "#64748b", border: "#e2e8f0",
  green: "#166534", greenLight: "#dcfce7", red: "#991b1b", redLight: "#fee2e2",
  yellow: "#92400e", yellowLight: "#fef3c7", blue: "#075985", blueLight: "#e0f2fe",
};
const card = { background: C.white, borderRadius: 12, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", marginBottom: 20 };
const th = { textAlign: "left", padding: "10px 12px", fontSize: 12, color: C.muted, borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" };
const td = { padding: "10px 12px", fontSize: 13, color: C.text, borderBottom: `1px solid ${C.border}` };
const btn = { background: "transparent", color: C.teal, border: `1px solid ${C.teal}`, borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" };

function Header({ title, desc, onRefresh, loading }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, gap: 12 }}>
      <div>
        <h3 style={{ margin: 0, fontSize: 18, color: C.text }}>{title}</h3>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: C.muted }}>{desc}</p>
      </div>
      <button style={btn} onClick={onRefresh} disabled={loading}>{loading ? "Memuat..." : "↻ Muat ulang"}</button>
    </div>
  );
}

function ErrBox({ msg }) {
  if (!msg) return null;
  return <div style={{ background: C.redLight, color: C.red, padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{msg}</div>;
}

/* ═══ AUDIT LOG ═══ */
export function AdminAuditTab() {
  const [logs, setLogs] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/m4/audit-logs");
      if (!res.ok) throw new Error("Gagal memuat audit log (" + res.status + ")");
      const d = await res.json();
      setLogs(Array.isArray(d) ? d : []);
      setErr("");
    } catch (e) { setErr(e.message); setLogs([]); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  return (
    <div style={card}>
      <Header title="Audit Log" desc="50 aktivitas terakhir di sistem (siapa melakukan apa dan kapan)." onRefresh={load} loading={loading} />
      <ErrBox msg={err} />
      {logs.length === 0 && !err ? (
        <p style={{ textAlign: "center", color: C.muted, fontSize: 14 }}>Belum ada aktivitas tercatat.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr>
              <th style={th}>Waktu</th><th style={th}>Pengguna</th><th style={th}>Aksi</th><th style={th}>Endpoint</th><th style={th}>IP</th>
            </tr></thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id}>
                  <td style={td}>{new Date(l.timestamp).toLocaleString("id-ID")}</td>
                  <td style={td}><b>{l.username || "-"}</b></td>
                  <td style={td}>{l.action}</td>
                  <td style={{ ...td, fontFamily: "monospace" }}>{l.endpoint}</td>
                  <td style={td}>{l.ip_address || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ═══ STATUS LAYANAN ═══ */
const SERVICES = [
  { key: "m1", nama: "M1 · Rekam Medis" },
  { key: "m2", nama: "M2 · Teleconsultation" },
  { key: "m3", nama: "M3 · E-Prescription" },
  { key: "m4", nama: "M4 · Auth & Security" },
];

export function AdminLayananTab() {
  const [hasil, setHasil] = useState({});
  const [loading, setLoading] = useState(false);

  async function cek() {
    setLoading(true);
    const out = {};
    await Promise.all(SERVICES.map(async s => {
      const t0 = performance.now();
      try {
        const res = await fetch("/" + s.key + "/health");
        out[s.key] = { ok: res.ok, ms: Math.round(performance.now() - t0), kode: res.status };
      } catch (e) { out[s.key] = { ok: false, ms: null, kode: "tidak terhubung" }; }
    }));
    setHasil(out);
    setLoading(false);
  }
  useEffect(() => { cek(); }, []);

  return (
    <div style={card}>
      <Header title="Status Layanan" desc="Pemeriksaan endpoint /health tiap microservice." onRefresh={cek} loading={loading} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
        {SERVICES.map(s => {
          const h = hasil[s.key];
          const ok = h && h.ok;
          return (
            <div key={s.key} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 8 }}>{s.nama}</div>
              <span style={{ display: "inline-block", padding: "3px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600,
                background: !h ? C.yellowLight : ok ? C.greenLight : C.redLight,
                color: !h ? C.yellow : ok ? C.green : C.red }}>
                {!h ? "Memeriksa..." : ok ? "● Aktif" : "● Bermasalah"}
              </span>
              {h && <div style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>
                {ok ? "Respon " + h.ms + " ms" : "Kode: " + h.kode}
              </div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══ MONITORING RESEP ═══ */
const STATUS = {
  masuk: { label: "📥 Resep Masuk", bg: C.blueLight, color: C.blue },
  disiapkan: { label: "💊 Disiapkan", bg: C.yellowLight, color: C.yellow },
  diterima: { label: "✅ Resep Diterima", bg: C.greenLight, color: C.green },
};

export function AdminResepTab() {
  const [reseps, setReseps] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const r = await api.getAllPrescriptions("");
      setReseps(Array.isArray(r) ? r : []);
      setErr("");
    } catch (e) { setErr(e.message); setReseps([]); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const hitung = k => reseps.filter(r => r.status === k).length;
  const lainnya = reseps.filter(r => !STATUS[r.status]).length;

  return (
    <div>
      <div style={card}>
        <Header title="Monitoring Resep" desc="Ringkasan seluruh resep digital berdasarkan status." onRefresh={load} loading={loading} />
        <ErrBox msg={err} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
            <div style={{ fontSize: 12, color: C.muted }}>Total resep</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: C.text }}>{reseps.length}</div>
          </div>
          {Object.entries(STATUS).map(([k, s]) => (
            <div key={k} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 16, background: s.bg }}>
              <div style={{ fontSize: 12, color: s.color, fontWeight: 600 }}>{s.label}</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{hitung(k)}</div>
            </div>
          ))}
          {lainnya > 0 && (
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 12, color: C.muted }}>Status lain</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: C.text }}>{lainnya}</div>
            </div>
          )}
        </div>
      </div>

      <div style={card}>
        <h4 style={{ margin: "0 0 12px", fontSize: 15, color: C.text }}>Daftar resep</h4>
        {reseps.length === 0 && !err ? (
          <p style={{ textAlign: "center", color: C.muted, fontSize: 14 }}>Belum ada data resep.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr>
                <th style={th}>Obat</th><th style={th}>Pasien</th><th style={th}>Dokter</th><th style={th}>Waktu</th><th style={th}>Status</th>
              </tr></thead>
              <tbody>
                {reseps.map(r => {
                  const s = STATUS[r.status];
                  return (
                    <tr key={r.id}>
                      <td style={td}><b>{r.nama_obat}</b><div style={{ fontSize: 12, color: C.muted }}>{r.dosis} · {r.frekuensi} · {r.durasi_hari} hari</div></td>
                      <td style={td}>{r.patient_username}</td>
                      <td style={td}>{r.dokter_username}</td>
                      <td style={td}>{r.waktu ? new Date(r.waktu.replace(" ", "T") + "Z").toLocaleString("id-ID") : "-"}</td>
                      <td style={td}>
                        <span style={{ padding: "3px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: s ? s.bg : C.yellowLight, color: s ? s.color : C.yellow }}>
                          {s ? s.label : r.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
