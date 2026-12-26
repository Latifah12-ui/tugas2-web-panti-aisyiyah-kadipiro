import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

const NAMA_PANTI = "Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro";

const MENU = [["/", "Beranda"], ["/profil", "Profil"], ["/layanan", "Layanan"],
  ["/berita", "Berita"], ["/agenda", "Agenda"], ["/unduhan", "Unduhan"], ["/donasi", "Donasi"], ["/kontak", "Kontak"]];
const HEADER_MENU = MENU.filter(([to]) => to !== "/donasi");
const FOOTER_MENU = MENU.filter(([to]) => !["/", "/donasi"].includes(to));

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
      <main className="container myschool-page"><Outlet /></main>
      <footer className="footer site-footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-col footer-brand">
              <div className="footer-brand-lockup">
                <img className="footer-logo" src="/logo-panti-aisyiyah.png" alt="" />
                <Link to="/" className="footer-brand-name">Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro</Link>
              </div>
              <p className="footer-tagline">Amal usaha sosial Pimpinan Daerah 'Aisyiyah Kota Surakarta.</p>
              <p className="footer-description">Pengasuhan dan pendampingan bagi anak perempuan yatim dan dhuafa.</p>
              <Link className="footer-donate-button" to="/donasi"><i className="bi bi-heart-fill" aria-hidden="true" /> Donasi Sekarang</Link>
            </div>
            <div className="footer-col">
              <h2 className="footer-heading">Jelajahi</h2>
              <ul className="footer-links footer-main-links">
                {FOOTER_MENU.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
              </ul>
              <h3 className="footer-related-heading">Tautan Terkait</h3>
              <ul className="footer-links footer-related-links">
                <li><a href="https://muhammadiyah.or.id/" target="_blank" rel="noreferrer">Muhammadiyah</a></li>
                <li><a href="https://aisyiyah-surakarta.or.id/" target="_blank" rel="noreferrer">PDA Kota Surakarta</a></li>
                <li><a href="https://www.instagram.com/aisyiyah_kadipiro2/" target="_blank" rel="noreferrer">Instagram PAYPA II Kadipiro</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h2 className="footer-heading">Hubungi Kami</h2>
              <address className="footer-address">
                <p className="footer-contact-line"><i className="bi bi-geo-alt-fill" aria-hidden="true" /><span>Jl. Tulang Bawang Utara No. 41, Sukomulyo, RT 06/RW XI, Kelurahan Kadipiro, Kecamatan Banjarsari, Kota Surakarta, Jawa Tengah 57136</span></p>
                <p className="footer-contact-line"><i className="bi bi-map-fill" aria-hidden="true" /><a href="https://www.google.com/maps/search/?api=1&query=Jl.%20Tulang%20Bawang%20Utara%20No.%2041%2C%20Sukomulyo%2C%20RT%2006%2FRW%20XI%2C%20Kelurahan%20Kadipiro%2C%20Kecamatan%20Banjarsari%2C%20Kota%20Surakarta%2C%20Jawa%20Tengah%2057136" target="_blank" rel="noreferrer">Lihat lokasi di Google Maps</a></p>
                <p className="footer-contact-line"><i className="bi bi-telephone-fill" aria-hidden="true" /><span><a href="tel:+62271742485">(0271) 742485</a> / <a href="tel:+628122647273">0812-2647-273</a></span></p>
                <p className="footer-contact-line"><i className="bi bi-envelope-fill" aria-hidden="true" /><a href="mailto:pantiyatimaisyiyah2kadipiro@gmail.com">pantiyatimaisyiyah2kadipiro@gmail.com</a></p>
              </address>
            </div>
          </div>
          <div className="footer-bottom">
            <p className="footer-copyright">© 2026 Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
