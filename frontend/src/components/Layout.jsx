import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useFetch } from "../hooks.js";

const MENU = [["/", "Beranda"], ["/profil", "Profil"], ["/layanan", "Layanan"],
  ["/berita", "Berita"], ["/agenda", "Agenda"], ["/donasi", "Donasi"], ["/kontak", "Kontak"]];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [logoAvailable, setLogoAvailable] = useState(true);
  const profil = useFetch("/profil/").data;
  const tautan = useFetch("/tautan/").data || [];
  const nama = profil?.nama_singkat || "Panti Asuhan Aisyiyah";
  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          {logoAvailable && (
            <img src="/logo-muhammadiyah.svg" alt="Logo Muhammadiyah" width="36" height="36"
              onError={() => setLogoAvailable(false)} />
          )}
          <span>{nama}</span>
        </Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <nav className={open ? "nav open" : "nav"} onClick={() => setOpen(false)}>
          {MENU.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>)}
        </nav>
      </header>
      <main className="container"><Outlet /></main>
      <footer className="footer">
        <div className="container cols">
          <div>
            <strong>{profil?.nama || nama}</strong>
            <p>{profil?.alamat}</p>
            <p>{[profil?.telepon, profil?.email].filter(Boolean).join(" · ")}</p>
          </div>
          <div>
            <strong>Tautan terkait</strong>
            <ul>{tautan.map((t) => <li key={t.id}><a href={t.url} target="_blank" rel="noreferrer">{t.nama}</a></li>)}</ul>
          </div>
        </div>
        <div className="container small">
          <p>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi {nama}.</p>
          <p>Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.</p>
        </div>
      </footer>
    </>
  );
}
