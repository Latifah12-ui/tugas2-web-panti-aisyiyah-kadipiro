import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

const NAMA_PANTI = "Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro";

const MENU = [["/", "Beranda"], ["/profil", "Profil"], ["/layanan", "Layanan"],
  ["/berita", "Berita"], ["/agenda", "Agenda"], ["/donasi", "Donasi"], ["/kontak", "Kontak"]];
const FOOTER_MENU = MENU.filter(([to]) => to !== "/");

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [logoAvailable, setLogoAvailable] = useState(true);

  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          {logoAvailable && (
            <img src="/logo-muhammadiyah.svg" alt="Logo Muhammadiyah" width="36" height="36"
              onError={() => setLogoAvailable(false)} />
          )}
          <span>{NAMA_PANTI}</span>
        </Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open}>
          <span /><span /><span />
        </button>
        <nav className={open ? "nav open" : "nav"} onClick={() => setOpen(false)}>
          {MENU.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>)}
        </nav>
      </header>
      <main className="container"><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <section className="footer-col footer-brand">
              <Link to="/" className="footer-brand-name">Panti Asuhan Yatim Putri Aisyiyah II Kadipiro</Link>
              <p className="footer-tagline">Di bawah Pimpinan Daerah 'Aisyiyah Kota Surakarta</p>
              <p className="footer-description">Pengasuhan dan pendidikan anak yatim putri di Kadipiro, Surakarta.</p>
            </section>
            <section className="footer-col">
              <h2 className="footer-heading">Tautan Cepat</h2>
              <ul className="footer-links">
                {FOOTER_MENU.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
              </ul>
            </section>
            <section className="footer-col">
              <h2 className="footer-heading">Persyarikatan</h2>
              <ul className="footer-links">
                <li><a href="https://muhammadiyah.or.id/" target="_blank" rel="noreferrer">Persyarikatan Muhammadiyah</a></li>
                <li><a href="https://aisyiyah-surakarta.or.id/" target="_blank" rel="noreferrer">PDA Kota Surakarta</a></li>
              </ul>
            </section>
            <section className="footer-col">
              <h2 className="footer-heading">Hubungi Kami</h2>
              <address className="footer-address">Jalan Tulang Bawang Utara No. 41, Kadipiro, Banjarsari, Surakarta</address>
            </section>
          </div>
          <p className="footer-disclaimer">Situs ini dibuat untuk tugas kuliah Informatika Universitas Muhammadiyah Surakarta dan bukan situs resmi Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro.</p>
          <div className="footer-bottom">
            <p className="footer-copyright">© 2026 Panti Asuhan Yatim Putri Aisyiyah II Kadipiro. Website tugas kuliah, bukan website resmi Panti Asuhan Yatim Putri Aisyiyah II Kadipiro.</p>
            <p className="footer-credit">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, Wikimedia Commons, CC BY-SA 4.0.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
