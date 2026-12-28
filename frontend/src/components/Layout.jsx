import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useFetch } from "../hooks.js";

const NAMA_PANTI = "Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro Surakarta";

const MENU = [["/", "Beranda"], ["/profil", "Profil"], ["/layanan", "Layanan"],
  ["/berita", "Berita"], ["/agenda", "Agenda"], ["/unduhan", "Unduhan"], ["/donasi", "Donasi"], ["/kontak", "Kontak"]];
const HEADER_MENU = MENU.filter(([to]) => to !== "/donasi");
const FOOTER_MENU = MENU.filter(([to]) => !["/", "/donasi"].includes(to));

export default function Layout() {
  const [open, setOpen] = useState(false);
  const navListRef = useRef(null);
  const location = useLocation();
  const [indicatorLeft, setIndicatorLeft] = useState(0);
  const profilState = useFetch("/profil/");
  const tautanState = useFetch("/tautan/");
  const profil = profilState.data;
  const telepon = profil?.telepon?.split(/[\\/,]/).map((item) => item.trim()).filter(Boolean) || [];
  const instagramLink = tautanState.data?.find((item) => /instagram/i.test(item.nama) || /instagram\.com/i.test(item.url));
  const nomorWhatsApp = telepon.find((nomor) => /^08\d{8,}$/.test(nomor.replace(/\D/g, "")));
  const tautanWhatsApp = nomorWhatsApp ? `https://wa.me/62${nomorWhatsApp.replace(/\D/g, "").slice(1)}` : null;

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

  useEffect(() => setOpen(false), [location.pathname]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const banner = document.querySelector(
        ".agp-page-heading, .services-page .services-intro, .berita-page .news-page-heading, .downloads-page .section-title, .contact-page .contact-page-heading"
      );
      if (!banner) return;
      const mobile = window.innerWidth <= 600;
      const agenda = banner.classList.contains("agp-page-heading");
      if (agenda) {
        const agendaPage = document.querySelector("main.myschool-page > .agp");
        agendaPage?.style.setProperty("padding-left", "0", "important");
        agendaPage?.style.setProperty("padding-right", "0", "important");
      }
      banner.style.setProperty("box-sizing", "border-box", "important");
      banner.style.setProperty("width", "960px", "important");
      banner.style.setProperty("max-width", mobile ? "calc(100% - 32px)" : "calc(100% - 48px)", "important");
      banner.style.setProperty("height", mobile ? "168px" : "178px", "important");
      banner.style.setProperty("min-height", mobile ? "168px" : "178px", "important");
      banner.style.setProperty("margin", mobile ? "0 auto 18px" : "0 auto 24px", "important");
      banner.style.setProperty("padding", mobile ? "22px 18px" : "28px 34px", "important");
      banner.style.setProperty("border-radius", mobile ? "19px" : "22px", "important");
    });
    return () => window.cancelAnimationFrame(frame);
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
            <img className="logo-mark-image" src="/logo-panti-aisyiyah.png" alt="Logo Panti Asuhan Yatim Putri Aisyiyah II Kadipiro Surakarta" />
            <span className="brand-copy">
              <h1 className="sitename sitename-full">{NAMA_PANTI}</h1>
              <h1 className="sitename sitename-short">PAYPA II</h1>
              <span className="brand-slogan">Berakhlak Mulia, Cerdas, Terampil dan <em>Mandiri.</em></span>
            </span>
          </Link>
          <nav
            className="navmenu"
            aria-label="Navigasi utama"
            onClick={(event) => {
              if (open && event.target === event.currentTarget) setOpen(false);
            }}
          >
            <ul id="primary-navigation" ref={navListRef}>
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
      {open && createPortal(
        <nav className="mobile-menu-portal" aria-label="Navigasi utama" onClick={() => setOpen(false)}>
          <ul>
            {HEADER_MENU.map(([to, label]) => <li key={to}><NavLink to={to} end={to === "/"}>{label}</NavLink></li>)}
          </ul>
        </nav>,
        document.body
      )}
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
                {FOOTER_MENU.map(([to, label]) => <li key={to}><Link to={to}><i className="bi bi-stars footer-link-sparkle" aria-hidden="true" />{label}</Link></li>)}
              </ul>
              <h2 className="footer-heading footer-related-heading">Tautan Terkait</h2>
              <ul className="footer-links footer-related-links">
                {tautanState.loading && <li className="footer-description" role="status">Memuat tautan...</li>}
                {tautanState.error && <li className="footer-description" role="status">Tautan terkait belum dapat dimuat.</li>}
                {tautanState.data?.filter((item) => !/instagram/i.test(item.nama) && !/instagram\.com/i.test(item.url)).map((item) => <li key={item.id}><a href={item.url} target="_blank" rel="noreferrer">{item.nama}</a></li>)}
                {!tautanState.loading && !tautanState.error && !tautanState.data?.length && <li className="footer-description">Belum ada tautan terkait.</li>}
              </ul>
            </div>
            <div className="footer-col">
              <h2 className="footer-heading">Hubungi Kami</h2>
              {profilState.loading && <p className="footer-description" role="status">Memuat kontak...</p>}
              {profilState.error && <p className="footer-description" role="status">Kontak belum dapat dimuat.</p>}
              {profil && (
                <address className="footer-address">
                  {profil.alamat && <p className="footer-contact-line"><i className="bi bi-geo-alt-fill" aria-hidden="true" /><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profil.alamat)}`} target="_blank" rel="noreferrer">{profil.alamat}</a></p>}
                  {telepon.length > 0 && <p className="footer-contact-line"><i className={`bi ${tautanWhatsApp ? "bi-whatsapp" : "bi-telephone-fill"}`} aria-hidden="true" />{tautanWhatsApp ? <a href={tautanWhatsApp} target="_blank" rel="noreferrer">{telepon.join("/")}</a> : <span>{telepon.map((nomor, index) => <span key={nomor}>{index > 0 && "/"}<a href={`tel:${nomor.replace(/[^\d+]/g, "")}`}>{nomor}</a></span>)}</span>}</p>}
                  {profil.email && <p className="footer-contact-line"><i className="bi bi-envelope-fill" aria-hidden="true" /><a href={`mailto:${profil.email}`}>{profil.email}</a></p>}
                  {instagramLink && <p className="footer-contact-line"><i className="bi bi-instagram" aria-hidden="true" /><a href={instagramLink.url} target="_blank" rel="noreferrer">@aisyiyah_kadipiro2</a></p>}
                </address>
              )}
            </div>
          </div>
          <p className="footer-disclaimer">Situs ini dibuat untuk tugas kuliah Informatika Universitas Muhammadiyah Surakarta dan bukan situs resmi Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro.</p>
          <div className="footer-bottom">
            <p className="footer-copyright">Â© {new Date().getFullYear()} Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
