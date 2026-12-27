import { useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import { fmtTanggal } from "../components/Status.jsx";
import { isRealProgram } from "../programs.js";

const PENGANTAR_PARAGRAF_1 = "PAYPA II Kadipiro Surakarta merupakan amal usaha sosial Pimpinan Daerah 'Aisyiyah Kota Surakarta yang menyediakan layanan pengasuhan bagi anak perempuan Muslim yang berstatus yatim, piatu, yatim piatu, maupun berasal dari keluarga dhuafa.";
const PENGANTAR_PARAGRAF_2 = "Dengan mengedepankan kasih sayang dan kepedulian, panti berkomitmen mendampingi tumbuh kembang anak melalui pemenuhan kebutuhan pendidikan, kesehatan, perlindungan, serta pembekalan keterampilan untuk mempersiapkan mereka menjadi pribadi yang mandiri dan berdaya.";
const LAYANAN_PHOTOS = [
  { image: "/layanan/tapak-suci/latihan-2.jpeg", alt: "Peserta bersiap mengikuti latihan Tapak Suci", caption: "Persiapan latihan di aula panti." },
  { image: "/layanan/keterampilan/keterampilan-bros.jpeg", alt: "Hasil keterampilan membuat bros", caption: "Contoh hasil kegiatan keterampilan membuat bros." },
  { image: "/layanan/logmart/logmart-interior-1.jpeg", alt: "Lorong rak produk di Toko LOGMart", caption: "Rak produk di bagian dalam toko." },
];

function programImage(item) {
  if (item.gambar) return item.gambar;
  const identity = `${item.slug || ""} ${item.nama || ""}`.toLowerCase();
  if (identity.includes("keterampilan") || identity.includes("potensi")) {
    return "/layanan/keterampilan/keterampilan-bros.jpeg";
  }
  if (identity.includes("pendidikan") || identity.includes("karakter") || identity.includes("ibadah")) {
    return "/berita/pembelajaran-ibadah-dan-akhlaq/suasana-belajar-1.jpeg";
  }
  if (identity.includes("pengasuhan") || identity.includes("perlindungan")) {
    return "/berita/shoja-doa-bersama/kebersamaan-1.jpeg";
  }
  return "/layanan/tapak-suci/latihan-3.jpeg";
}

function BerandaSection({ path, judul, eyebrow, itemName, tautan, className = "", children }) {
  const state = useFetch(path);
  return (
    <section className={`section ${className}`}>
      <div className="container section-title">
        {itemName === "layanan" && <div className="section-kicker"><span className="section-kicker-icon"><i className="bi bi-heart-pulse" aria-hidden="true" /></span><span>Komitmen Kami</span></div>}
        {itemName === "berita" && <div className="section-kicker"><span className="section-kicker-icon"><i className="bi bi-newspaper" aria-hidden="true" /></span><span>Kabar Panti</span></div>}
        <h2>{itemName === "layanan" ? "Layanan dan Pembinaan" : judul}</h2>
        <p>{itemName === "layanan" ? "Mendukung anak melalui kasih sayang, pendidikan, dan pembinaan berkelanjutan." : itemName === "berita" ? "Kabar dan informasi terbaru seputar kegiatan panti." : eyebrow}</p>
      </div>
      <div className="container">
        <div className="home-section-action">
          <Link className="section-link" to={tautan}>
            Semua {itemName} <span className={itemName === "layanan" ? "section-link-arrow" : undefined} aria-hidden="true">&rarr;</span>
          </Link>
        </div>
        {state.loading ? <p className="state">Memuat {itemName}…</p>
          : state.error ? <p className="state error">Data {itemName} belum dapat dimuat.</p>
        : (() => {
          const result = state.data.results ?? state.data;
          const items = (Array.isArray(result) ? result : [])
            .filter((item) => itemName !== "layanan" || isRealProgram(item))
            .slice(0, 3);
          return items.length ? children(items) : <p className="empty-state">Belum ada {itemName}.</p>;
        })()}
      </div>
    </section>
  );
}

function getResults(state) {
  const results = state.data?.results ?? state.data ?? [];
  return Array.isArray(results) ? results : [];
}

function eventDateParts(value) {
  const date = new Date(value);
  return {
    month: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date),
    day: new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(date),
    year: new Intl.DateTimeFormat("id-ID", { year: "numeric" }).format(date),
    time: new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(date),
  };
}

function HomeHero() {
  return (
    <section id="hero" className="hero section myschool-home-hero">
      <div className="hero-container">
        <div className="hero-content">
          <h1>
            Berakhlak Mulia, Cerdas, Terampil dan <em className="hero-tagline-em">Mandiri.</em>
          </h1>
          <p className="hero-caption">Menciptakan lingkungan pengasuhan yang penuh kasih, mendukung pendidikan, dan membekali setiap anak untuk meraih masa depan yang lebih baik.</p>
          <div className="cta-buttons">
            <Link to="/donasi" className="btn-apply">Dukung panti</Link>
            <Link to="/profil" className="btn-tour">Kenali panti</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
function HomeAffiliations() {
  const partners = [
    { name: "SD Muhammadiyah 22 Sruni Surakarta" },
    { name: "SMP Muhammadiyah 2 Surakarta", logo: "https://smpmuh2ska.sch.id/wp-content/uploads/2022/12/LogoCroped3.png" },
    { name: "SMK Muhammadiyah 4 Surakarta", logo: "https://smkmuh4ska.sch.id/wp-content/uploads/2020/05/logobaru_kecil-1.png" },
    { name: "SMK Muhammadiyah 5 Surakarta", logo: "https://smkmuh5surakarta.sch.id/assets/img/logosmk.png" },
    { name: "SMK Negeri 7 Surakarta", logo: "https://smkn7surakarta.sch.id/wp-content/uploads/2026/01/Logo-SMKN-7.png" },
    { name: "Universitas Muhammadiyah Surakarta (Prodi PGSD)", logo: "https://storage.googleapis.com/web_ums_object_storage/uploads/logo/hJSfcX9ZYUoft9d4Jp8n2nKiKlhHkUXskMz8vSq1.png" },
    { name: "Universitas Muhammadiyah PKU Surakarta", logo: "https://sistem.lldikti6.id/data/logo/061081.jpg" },
    { name: "Universitas 'Aisyiyah Kota Surakarta", logo: "https://sistem.lldikti6.id/data/logo/061057.jpg" },
    { name: "Lembaga Koordinasi Kesejahteraan Sosial Kota Surakarta" },
    { name: "Forum Lembaga Kesejahteraan Sosial Anak" },
  ];
  const activityPartners = [
    { name: "LazisMu", logo: "https://lazismu.org/wp-content/uploads/2025/04/logo-lazismu-300x158.png" },
    { name: "BPVP Surakarta", logo: "https://bpvpsurakarta.kemnaker.go.id/wp-content/uploads/2026/01/Logo-BPVP-Surakarta-01.svg" },
    { name: "UNISRI Surakarta", logo: "https://fisip.unisri.ac.id/wp-content/uploads/2025/04/logo-unisri.png" },
    { name: "Majelis Ekonomi dan Ketenagakerjaan PDA Kota Surakarta" },
  ];
  const renderPartner = (organization, fallbackIcon) => (
    <li className="home-affiliation-item" key={organization.name}>
      {organization.logo ? (
        <img src={organization.logo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      ) : (
        <i className={fallbackIcon} aria-hidden="true" />
      )}
      <span>{organization.name}</span>
    </li>
  );

  return (
    <section className="home-partners-card" aria-label="Mitra dan jejaring kolaborasi">
      <div className="home-affiliations" aria-labelledby="home-affiliations-title">
        <h2 id="home-affiliations-title">Mitra dan Jejaring Kolaborasi</h2>
        <p className="home-affiliations-intro">Bersama berbagai lembaga pendidikan dan sosial, kami membangun kolaborasi untuk mendukung pengasuhan serta masa depan anak.</p>
        <ul className="home-affiliation-grid" aria-label="Mitra kerja sama">
          {partners.map((organization) => renderPartner(organization, "bi bi-building"))}
        </ul>
        <div className="home-activity-partners">
          <h3>Mitra Kegiatan</h3>
          <ul className="home-affiliation-grid home-activity-partner-grid" aria-label="Mitra kegiatan">
            {activityPartners.map((organization) => renderPartner(organization, "bi bi-people"))}
          </ul>
        </div>
      </div>
    </section>
  );
}
function HomeStory() {
  return (
    <section className="cerita" aria-labelledby="home-story-title">
      <style>{`
        .home-page section.cerita { padding: 72px 0; background: #f5f8f6; }
        .cerita-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: 56px; align-items: center; }
        .home-page .cerita h2 { margin: 0 0 24px; color: #14472a; font-size: clamp(28px, 3.2vw, 40px); font-weight: 800; line-height: 1.25; }
        .home-page .cerita-teks { margin: 0; color: #3f4a44; font-size: 18px; line-height: 1.8; }
        .cerita-tombol { display: inline-block; padding: 12px 22px; border-radius: 6px; background: #14472a; color: #fff; font-weight: 700; }
        .cerita-tombol:hover, .cerita-tombol:focus-visible { background: #1c7a3f; color: #fff; }
        .cerita-angka { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin: 32px 0 0; border-top: 1px solid #cfdcd2; }
        .cerita-angka > div { padding: 20px 20px 0 0; }
        .cerita-angka > div + div { padding-left: 24px; border-left: 1px solid #cfdcd2; }
        .cerita-angka strong { display: block; color: #14472a; font-size: 36px; line-height: 1.2; }
        .cerita-angka span { display: block; font-weight: 700; }
        .home-page .cerita-angka p { margin: 4px 0 0; color: #5b6660; font-size: 14px; }
        @media (max-width: 991px) {
          .home-page section.cerita { padding: 48px 0; }
          .cerita-grid { grid-template-columns: minmax(0, 1fr); gap: 30px; }
        }
      `}</style>
      <div className="container">
        <div className="cerita-grid">
          <div className="cerita-copy">
            <h2 id="home-story-title">Pengasuhan yang Menumbuhkan Kemandirian</h2>
            <p className="cerita-teks">{PENGANTAR_PARAGRAF_1}</p>
            <p className="cerita-teks">{PENGANTAR_PARAGRAF_2}</p>
            <Link className="cerita-tombol" to="/profil">
              Kenali perjalanan panti <span className="cerita-tombol-arrow" aria-hidden="true">&gt;</span>
            </Link>
          </div>
          <figure className="cerita-foto-card">
            <img src="/layanan/tapak-suci/latihan-3.jpeg" alt="Anak-anak mengikuti kegiatan Tapak Suci di panti" loading="lazy" />
          </figure>
        </div>
      </div>
    </section>
  );
}


function HighlightStats() {
  const items = [
    { value: "1996", label: "Tahun Berdiri", detail: "Berdiri sejak 25 Desember 1996.", icon: "bi-calendar-heart" },
    { value: "A", label: "Akreditasi LKSA", detail: "Memperoleh predikat akreditasi Sangat Baik.", icon: "bi-patch-check" },
    { value: "10", label: "Mitra Kerja Sama", detail: "Terhubung dengan berbagai lembaga pendidikan dan sosial.", icon: "bi-people" },
    { value: "3", label: "Program Kerja", detail: "Program jangka pendek, menengah, dan panjang.", icon: "bi-list-check" },
    { value: "9+", label: "Fokus Pelayanan", detail: "Pengasuhan, pendidikan, kesehatan, perlindungan, dan pengembangan anak.", icon: "bi-heart-pulse" },
  ];
  return (
    <section className="home-overview-card" aria-label="Statistik panti">
      <div className="home-impact-stats" aria-label="Informasi penting tentang panti">
        {items.map((item) => (
          <div className="home-impact-stat" key={item.label}>
            <span className="home-impact-icon" aria-hidden="true"><i className={`bi ${item.icon}`} /></span>
            <strong>{item.value}</strong>
            <span className="home-impact-label">{item.label}</span>
            <p>{item.detail}</p>
          </div>
        ))}
      </div>

    </section>
  );
}

function HomeMoments() {
  const moments = [
    { title: "Tapak Suci", detail: "Suasana latihan di aula.", image: "/layanan/tapak-suci/latihan-3.jpeg", className: "home-moment-small home-moment-left" },
    { title: "Keterampilan", detail: "Contoh hasil kegiatan keterampilan membuat bros.", image: "/layanan/keterampilan/keterampilan-bros.jpeg", className: "home-moment-main" },
    { title: "LOGMart", detail: "Rak produk di bagian dalam toko.", image: "/layanan/logmart/logmart-interior-1.jpeg", className: "home-moment-small home-moment-right" },
  ];
  return (
    <section id="students-life-block" className="students-life-block section home-moments" aria-label="Kegiatan dan keseharian">
      <div className="container section-title moments-heading">
        <span className="moments-heading-icon"><i className="bi bi-camera" aria-hidden="true" /></span>
        <div className="moments-heading-label">Ruang tumbuh dan belajar</div>
        <h2>Ruang untuk tumbuh, belajar, dan berbagi</h2>
      </div>
      <div className="container">
        <div className="row g-4">
          <div className="col-12">
            <div className="visual-grid">
              <div className="main-visual">
                <img src={moments[0].image} alt={moments[0].title} className="img-fluid" loading="lazy" />
                <div className="overlay-badge"><i className="bi bi-heart-fill" aria-hidden="true" /><span>{moments[0].title}</span></div>
              </div>
              <div className="secondary-visuals">
                {moments.slice(1).map((moment) => (
                  <div className="small-visual" key={moment.title}>
                    <img src={moment.image} alt={moment.title} className="img-fluid" loading="lazy" />
                    <div className="visual-caption"><span>{moment.title}</span><small>{moment.detail}</small></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="highlights-section">
          <div className="row g-4">
            {LAYANAN_PHOTOS.map((photo) => (
              <div className="col-lg-4" key={photo.caption}>
                <article className="highlight-card">
                  <div className="highlight-image"><img src={photo.image} alt={photo.alt} className="img-fluid" loading="lazy" /></div>
                  <div className="highlight-content"><h5>{photo.caption}</h5></div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HomeNewsCards({ items }) {
  const [featured, ...supporting] = items;
  return (
    <div className="news-magazine-layout">
      <Link className="post-box news-featured" to={`/berita/${featured.slug}`}>
        <div className="news-featured-image">
          {featured.gambar_sampul && <img src={featured.gambar_sampul} alt={featured.judul} loading="lazy" />}
          <div className="news-featured-overlay">
            <span className="news-featured-label">Berita terbaru</span>
            <div className="meta"><span className="post-date">{fmtTanggal(featured.tanggal_terbit)}</span></div>
            <h3 className="post-title">{featured.judul}</h3>
            <p>{featured.ringkasan}</p>
          </div>
        </div>
      </Link>
      {supporting.length > 0 && <div className="news-support-grid">
        {supporting.map((item) => (
          <Link className="post-box news-support-card" to={`/berita/${item.slug}`} key={item.id}>
            {item.gambar_sampul && <div className="post-img"><img src={item.gambar_sampul} className="img-fluid" alt={item.judul} loading="lazy" /></div>}
            <div className="meta"><span className="post-date">{fmtTanggal(item.tanggal_terbit)}</span></div>
            <h3 className="post-title">{item.judul}</h3>
            <p>{item.ringkasan}</p>
          </Link>
        ))}
      </div>}
    </div>
  );
}

function HomeAgendaSection({ state }) {
  const allItems = getResults(state);
  const groupedItems = allItems.reduce((groups, item) => {
    const date = new Date(item.waktu_mulai);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    let group = groups.find((entry) => entry.key === key);
    if (!group) {
      group = { key, date: eventDateParts(item.waktu_mulai), items: [] };
      groups.push(group);
    }
    group.items.push(item);
    return groups;
  }, []).sort((a, b) => a.key.localeCompare(b.key));

  return (
    <section className="section events home-agenda">
      <div className="container section-title agenda-heading">
        <div className="section-kicker"><span className="section-kicker-icon"><i className="bi bi-calendar-event" aria-hidden="true" /></span><span>Jadwal Kegiatan</span></div>
        <h2>Agenda Mendatang</h2>
        <p>Ikuti berbagai kegiatan dan aktivitas yang akan datang.</p>
        {allItems.length === 0 && <Link className="section-link" to="/agenda">Semua agenda <span className="section-link-arrow" aria-hidden="true">&gt;</span></Link>}
      </div>
      <div className="container">
        {state.loading ? <p className="state">Memuat agenda…</p>
          : state.error ? <p className="state error">Data agenda belum dapat dimuat.</p>
            : groupedItems.length === 0 ? <p className="empty-state">Belum ada agenda.</p>
              : <div className="row g-4">
                {groupedItems.map((group) => (
                  <div className="col-lg-6" key={group.key}>
                    <article className="agenda-preview-card">
                      <header className="agenda-preview-head">
                        <time className="agenda-preview-date" dateTime={group.key}>
                          <span>{group.date.month}</span>
                          <strong>{group.date.day}</strong>
                          <small>{group.date.year}</small>
                        </time>
                        <span className="agenda-preview-status"><i className="bi bi-calendar-check" aria-hidden="true" /> Agenda mendatang</span>
                      </header>
                      <div className="agenda-preview-main">
                        <div className="agenda-preview-items">
                          {group.items.map((item) => {
                          const date = eventDateParts(item.waktu_mulai);
                          return (
                            <section className="agenda-preview-item" key={item.id}>
                              <h3>{item.nama}</h3>
                              {item.keterangan && <p>{item.keterangan}</p>}
                              <div className="agenda-preview-meta">
                                <span><i className="bi bi-clock" aria-hidden="true" />{date.time}</span>
                                {item.tempat && <span><i className="bi bi-geo-alt" aria-hidden="true" />{item.tempat}</span>}
                              </div>
                            </section>
                          );
                          })}
                        </div>

                      </div>
                      <footer className="agenda-preview-footer">
                        <Link to="/agenda">Lihat agenda <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
                      </footer>
                    </article>
                  </div>
                ))}
              </div>}
      </div>
    </section>
  );
}
export default function Beranda() {
  const profil = useFetch("/profil/");
  const agenda = useFetch("/agenda/?waktu=akan-datang");
  useTitle("Beranda", profil.data?.tagline || profil.data?.tentang || `${PENGANTAR_PARAGRAF_1} ${PENGANTAR_PARAGRAF_2}`);
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }, []);
  return (
    <div className="home-page">
      <HomeHero />
      <HighlightStats />
      <HomeStory />
      <HomeAffiliations />
      <BerandaSection path="/layanan/" judul="Layanan dan pembinaan" eyebrow="Membangun lingkungan yang mendukung setiap potensi anak." itemName="layanan" tautan="/layanan" className="home-layanan featured-programs">
        {(items) => {
          const [featured, ...rest] = items;
          return (
            <div className="featured-programs-wrapper">
              <div className="programs-showcase">
                <Link className="program-card featured-program" to={`/layanan/${featured.slug}`}>
                  <div className="card-image"><img src={programImage(featured)} alt={featured.nama} loading="lazy" /></div>
                  <div className="card-content">
                    <div className="program-category">Program Layanan</div>
                    <h3>{featured.nama}</h3>
                    <p>{featured.ringkasan}</p>
                    <div className="card-footer"><span className="learn-more">Lihat program layanan</span></div>
                  </div>
                </Link>
                  {rest.length > 0 && <div className="programs-list">
                  {rest.map((item) => (
                    <Link className="program-card program-item" to={`/layanan/${item.slug}`} key={item.id}>
                      <div className="card-image"><img src={programImage(item)} alt={item.nama} loading="lazy" /></div>
                      <div className="card-content">
                        <div className="program-category">Program Layanan</div>
                        <h3>{item.nama}</h3>
                        <p>{item.ringkasan}</p>
                        <div className="card-footer"><span className="learn-more">Lihat program layanan</span></div>
                      </div>
                    </Link>
                  ))}
                </div>}
              </div>
            </div>
          );
        }}
      </BerandaSection>
      <BerandaSection path="/berita/?page=1" judul="Berita terbaru" eyebrow="Kabar panti" itemName="berita" tautan="/berita" className="home-news recent-news">
        {(items) => <HomeNewsCards items={items} />}
      </BerandaSection>
      <HomeAgendaSection state={agenda} />
    </div>
  );
}




