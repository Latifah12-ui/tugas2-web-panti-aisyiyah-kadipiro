import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useFetch } from "../hooks.js";

const MENU = [["/", "Beranda"], ["/profil", "Profil"], ["/layanan", "Layanan"],
  ["/berita", "Berita"], ["/agenda", "Agenda"], ["/donasi", "Donasi"], ["/kontak", "Kontak"]];
const FOOTER_MENU = MENU.filter(([to]) => to !== "/");

function isAvailable(value) {
  return Boolean(value && value.trim() && value.trim().toLowerCase() !== "belum tersedia");
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [logoAvailable, setLogoAvailable] = useState(true);
  const profil = useFetch("/profil/").data;
  const tautan = useFetch("/tautan/").data || [];
  const layananResponse = useFetch("/layanan/").data || [];
  const layanan = (layananResponse.results ?? layananResponse).slice(0, 4);
  const nama = profil?.nama_singkat || "Panti Asuhan Aisyiyah";
  const namaLengkap = profil?.nama || "Panti Asuhan Yatim Putri Aisyiyah II Kadipiro";
  const deskripsi = isAvailable(profil?.tentang)
    ? profil.tentang
    : "Panti Asuhan Yatim Putri Aisyiyah II Kadipiro, Surakarta.";
  const tahun = new Date().getFullYear();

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
        <div className="footer-grid">
          <section className="footer-about">
            <Link to="/" className="footer-brand">{namaLengkap}</Link>
            {isAvailable(profil?.organisasi_induk) && <p className="footer-parent">Di bawah {profil.organisasi_induk}</p>}
            <p className="footer-description">{deskripsi}</p>
          </section>
          <section>
            <div className="footer-link-groups">
              <div className="footer-link-group">
                <h2 className="footer-heading">Tautan cepat</h2>
                <ul className="footer-links footer-quick-links">
                  {FOOTER_MENU.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
                </ul>
              </div>
              {tautan.length > 0 && <div className="footer-link-group">
                <h2 className="footer-heading">Tautan persyarikatan</h2>
                <ul className="footer-links footer-related">
                  {tautan.slice(0, 3).map((item) => <li key={item.id}><a href={item.url} target="_blank" rel="noreferrer">{item.nama}</a></li>)}
                </ul>
              </div>}
            </div>
          </section>
          <section>
            <h2 className="footer-heading">Program utama</h2>
            <ul className="footer-links">
              {layanan.length
                ? layanan.map((item) => <li key={item.id}><Link to={`/layanan/${item.slug}`}>{item.nama}</Link></li>)
                : <li><Link to="/layanan">Lihat informasi layanan</Link></li>}
            </ul>
          </section>
          <section>
            <h2 className="footer-heading">Hubungi kami</h2>
            <address className="footer-contact">
              {isAvailable(profil?.alamat) && <p><span aria-hidden="true">{"\u2316"}</span>{profil.alamat}</p>}
              {isAvailable(profil?.telepon) && <p><span aria-hidden="true">{"\u2667"}</span><a href={`tel:${profil.telepon}`}>{profil.telepon}</a></p>}
              {isAvailable(profil?.email) && <p><span aria-hidden="true">{"\u2709"}</span><a href={`mailto:${profil.email}`}>{profil.email}</a></p>}
              {!isAvailable(profil?.alamat) && !isAvailable(profil?.telepon) && !isAvailable(profil?.email)
                && <p className="footer-no-contact">Informasi kontak belum tersedia.</p>}
            </address>
          </section>
        </div>
        <div className="footer-bottom">
          <p>© {tahun} {namaLengkap}. Website tugas kuliah, bukan website resmi {nama}.</p>
          <p>Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, Wikimedia Commons, lisensi CC BY-SA 4.0.</p>
        </div>
      </footer>
    </>
  );
}

