import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

const NAMA_PANTI = "Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro";

const MENU = [["/", "Beranda"], ["/profil", "Profil"], ["/layanan", "Layanan"],
  ["/berita", "Berita"], ["/agenda", "Agenda"], ["/donasi", "Donasi"], ["/kontak", "Kontak"]];
const HEADER_MENU = MENU.filter(([to]) => to !== "/donasi");
const FOOTER_MENU = MENU.filter(([to]) => to !== "/");

export default function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className={`header sprout-header${open ? " mobile-nav-active" : ""}`}>
        <div className="header-container container-fluid container-xl position-relative d-flex align-items-center justify-content-between">
          <Link to="/" className="logo d-flex align-items-center me-auto me-xl-0">
            <img className="logo-mark-image" src="/logo-panti-aisyiyah.png" alt="Logo Panti Asuhan Yatim Putri Aisyiyah II Kadipiro" />
            <h1 className="sitename">{NAMA_PANTI}</h1>
          </Link>
          <nav className="navmenu" aria-label="Navigasi utama">
            <ul onClick={() => setOpen(false)}>
              {HEADER_MENU.map(([to, label]) => <li key={to}><NavLink to={to} end={to === "/"}>{label}</NavLink></li>)}
            </ul>
            <button className="mobile-nav-toggle d-xl-none" onClick={() => setOpen(!open)} aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open}>
              <i className={`bi ${open ? "bi-x" : "bi-list"}`} aria-hidden="true" />
            </button>
          </nav>
          <Link className="btn-getstarted" to="/donasi">
            <i className="bi bi-heart-fill" aria-hidden="true" /> Donasi
          </Link>
        </div>
      </header>
      <main className="container"><Outlet /></main>
      <footer className="footer site-footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-col footer-brand">
              <Link to="/" className="footer-brand-name">Panti Asuhan Yatim Putri Aisyiyah II Kadipiro</Link>
              <p className="footer-tagline">Di bawah Pimpinan Daerah 'Aisyiyah Kota Surakarta</p>
              <p className="footer-description">Pengasuhan dan pendidikan anak yatim putri di Kadipiro, Surakarta.</p>
            </div>
            <div className="footer-col">
              <h2 className="footer-heading">Tautan Cepat</h2>
              <ul className="footer-links">
                {FOOTER_MENU.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
              </ul>
            </div>
            <div className="footer-col">
              <h2 className="footer-heading">Persyarikatan</h2>
              <ul className="footer-links">
                <li><a href="https://muhammadiyah.or.id/" target="_blank" rel="noreferrer">Persyarikatan Muhammadiyah</a></li>
                <li><a href="https://aisyiyah-surakarta.or.id/" target="_blank" rel="noreferrer">PDA Kota Surakarta</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h2 className="footer-heading">Hubungi Kami</h2>
              <address className="footer-address">Jalan Tulang Bawang Utara No. 41, Kadipiro, Banjarsari, Surakarta</address>
            </div>
          </div>
          <div className="footer-bottom">
            <p className="footer-copyright">Â© 2026 Panti Asuhan Yatim Putri Aisyiyah II Kadipiro. Website tugas kuliah, bukan website resmi Panti Asuhan Yatim Putri Aisyiyah II Kadipiro.</p>
            <p className="footer-credit">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, Wikimedia Commons, CC BY-SA 4.0.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
