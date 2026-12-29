import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, tokens } from "../api.js";
import { useTitle } from "../hooks.js";

export default function Masuk() {
  useTitle("Masuk Pengurus", "Akses dashboard pengurus Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro.");
  const nav = useNavigate();
  const [f, setF] = useState({ username: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const d = await api("/auth/token/", { method: "POST", body: f });
      tokens.set(d.access, d.refresh);
      nav("/kelola");
    } catch (x) {
      setErr(x.status === 401 ? "Username atau password belum benar. Silakan coba lagi." : "Layanan belum dapat dihubungi. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="staff-login" aria-labelledby="staff-login-title">
      <div className="staff-login-card">
        <div className="staff-login-intro">
          <span className="staff-login-icon" aria-hidden="true"><i className="bi bi-shield-lock-fill" /></span>
          <p className="staff-login-eyebrow">AREA PENGURUS</p>
          <h1 id="staff-login-title">Selamat datang</h1>
          <p className="staff-login-description">Masuk untuk mengelola berita dan membaca pesan yang dikirim melalui website.</p>
        </div>

        <form className="staff-login-form" onSubmit={submit}>
          <label htmlFor="staff-username">Username</label>
          <input
            id="staff-username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck="false"
            required
            value={f.username}
            onChange={(e) => setF({ ...f, username: e.target.value })}
            disabled={loading}
          />

          <label htmlFor="staff-password">Password</label>
          <input
            id="staff-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={f.password}
            onChange={(e) => setF({ ...f, password: e.target.value })}
            disabled={loading}
          />

          {err && <p className="staff-login-error" role="alert">{err}</p>}

          <button className="staff-login-submit" type="submit" disabled={loading}>
            {loading ? <><span className="staff-login-spinner" aria-hidden="true" /> Memeriksa akun…</> : <>Masuk ke dashboard <i className="bi bi-arrow-right" aria-hidden="true" /></>}
          </button>
          <Link className="staff-login-back" to="/">Kembali ke halaman utama</Link>
        </form>
      </div>
      <p className="staff-login-footnote"><i className="bi bi-lock-fill" aria-hidden="true" /> Halaman ini khusus untuk pengurus yang memiliki akun.</p>
    </section>
  );
}
