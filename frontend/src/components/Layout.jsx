import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

const NAMA_PANTI = "Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro";

const MENU = [["/", "Beranda"], ["/profil", "Profil"], ["/layanan", "Layanan"],
  ["/berita", "Berita"], ["/agenda", "Agenda"], ["/unduhan", "Unduhan"], ["/donasi", "Donasi"], ["/kontak", "Kontak"]];
const HEADER_MENU = MENU.filter(([to]) => to !== "/donasi");
const FOOTER_MENU = MENU.filter(([to]) => !["/", "/donasi"].includes(to));

export default function Layout() {
  const [open, setOpen] = useState(false);
  const navListRef = useRef(null);
  const location = useLocation();
  const [indicatorLeft, setIndicatorLeft] = useState(0);

  useEffect(() => {
    if (!open) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useLayoutEffect(() => {
    const navList = navListRef.current;
    if (!navList) return undefined;

    const updateIndicator = () => {
      const activeLink = navList.querySelector("a.active");
      if (!activeLink) return;
      const navRect = navList.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      setIndicatorLeft(linkRect.left - navRect.left + linkRect.width / 2);
    };

    updateIndicator();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateIndicator) : null;
    observer?.observe(navList);
    window.addEventListener("resize", updateIndicator);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [location.pathname, open]);

  return (
    <>
      <header className={`header sprout-header${open ? " mobile-nav-active" : ""}`}>
        <div className="header-container container-fluid container-xl position-relative d-flex align-items-center justify-content-between">
          <Link to="/" className="logo d-flex align-items-center me-auto me-xl-0">
            <img className="logo-mark-image" src="/logo-panti-aisyiyah.png" alt="Logo Panti Asuhan Yatim Putri Aisyiyah II Kadipiro" />
            <h1 className="sitename sitename-full">{NAMA_PANTI}</h1>
            <h1 className="sitename sitename-short">PAYPA II</h1>
          </Link>
          <nav
            className="navmenu"
            aria-label="Navigasi utama"
            onClick={(event) => {
              if (open && event.target === event.currentTarget) setOpen(false);
            }}
          >
            <ul id="primary-navigation" ref={navListRef} onClick={() => setOpen(false)}>
              {HEADER_MENU.map(([to, label]) => <li key={to}><NavLink to={to} end={to === "/"}>{label}</NavLink></li>)}
              <span className="nav-active-indicator" style={{ left: `${indicatorLeft}px` }} aria-hidden="true" />
            </ul>
            <button className="mobile-nav-toggle d-xl-none" onClick={() => setOpen(!open)} aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="primary-navigation">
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
            </div>
            <div className="footer-col">
              <h2 className="footer-heading">Hubungi Kami</h2>
              <address className="footer-address">
                <p className="footer-contact-line"><i className="bi bi-geo-alt-fill" aria-hidden="true" /><a href="https://www.google.com/maps/search/?api=1&query=Jl.%20Tulang%20Bawang%20Utara%20No.%2041%2C%20Sukomulyo%2C%20RT%2006%2FRW%20XI%2C%20Kelurahan%20Kadipiro%2C%20Kecamatan%20Banjarsari%2C%20Kota%20Surakarta%2C%20Jawa%20Tengah%2057136" target="_blank" rel="noreferrer">Jl. Tulang Bawang Utara No. 41, Sukomulyo, RT 06/RW XI, Kelurahan Kadipiro, Kecamatan Banjarsari, Kota Surakarta, Jawa Tengah 57136</a></p>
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
