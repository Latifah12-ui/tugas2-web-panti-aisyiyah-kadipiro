import { useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import { fmtTanggal } from "../components/Status.jsx";

const PENGANTAR = "Melalui kasih sayang, pendidikan, dan pembinaan yang berkelanjutan, kami berkomitmen untuk tumbuh kembang anak-anak yatim dan dhuafa.";
const PANTI_FACTS = [
  { icon: "bi-people-fill", value: "27+", label: "Anak Asuh Dibina", detail: "Anak-anak yatim dan dhuafa yang kami bina" },
  { icon: "bi-award-fill", value: "11+", label: "Pengurus Aktif", detail: "Pengurus dan relawan yang berdedikasi" },
  { icon: "bi-calendar3", value: "5+", label: "Program & Kegiatan", detail: "Program pendidikan, keagamaan dan sosial" },
  { icon: "bi-heart-fill", value: "14+", label: "Donatur & Sahabat", detail: "Sahabat baik yang telah percaya dan mendukung" },
  { icon: "bi-globe-americas", value: "3982", label: "Total Pengunjung", detail: "Orang yang mengunjungi website ini" },
];
const LAYANAN_PHOTOS = [
  { image: "/layanan/tapak-suci/latihan-2.jpeg", alt: "Peserta bersiap mengikuti latihan Tapak Suci", caption: "Persiapan latihan di aula panti." },
  { image: "/layanan/keterampilan/keterampilan-bros.jpeg", alt: "Hasil keterampilan membuat bros", caption: "Contoh hasil kegiatan keterampilan membuat bros." },
  { image: "/layanan/logmart/logmart-interior-1.jpeg", alt: "Lorong rak produk di Toko LOGMart", caption: "Rak produk di bagian dalam toko." },
];

function BerandaSection({ path, judul, eyebrow, itemName, tautan, className = "", children }) {
  const state = useFetch(path);
  return (
    <section className={`section ${className}`}>
      <div className="container section-title">
        <h2>{judul}</h2>
        <p>{eyebrow}</p>
      </div>
      <div className="container">
        <div className="home-section-action">
          <Link className="section-link" to={tautan}>Semua {itemName} <span aria-hidden="true">→</span></Link>
        </div>
        {state.loading ? <p className="state">Memuat {itemName}…</p>
          : state.error ? <p className="state error">Data {itemName} belum dapat dimuat.</p>
        : (() => {
          const items = (state.data.results ?? state.data).slice(0, 3);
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

function HomeHero({ profile, agendaState }) {
  const featuredAgenda = !agendaState.loading && !agendaState.error ? getResults(agendaState)[0] : null;
  return (
    <section id="hero" className="hero section myschool-home-hero">
      <div className="hero-container">
        <div className="hero-content">
          <span className="hero-kicker">{profile?.organisasi_induk || "Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro"}</span>
          <h1>Menumbuhkan, <span>Mendidik, Mendampingi.</span></h1>
          <p>{profile?.tagline && profile.tagline.toLowerCase() !== "belum tersedia" ? profile.tagline : PENGANTAR}</p>
          <div className="cta-buttons">
            <Link to="/donasi" className="btn-apply">Dukung panti</Link>
            <Link to="/profil" className="btn-tour">Kenali panti</Link>
          </div>
          <div className="announcement">
            <div className="announcement-badge">Mendampingi</div>
            <p>sejak 1996</p>
          </div>
        </div>
      </div>
      <div className="highlights-container container">
        <div className="row gy-4">
          {PANTI_FACTS.slice(0, 3).map((fact) => (
            <div className="col-md-4" key={fact.label}>
              <article className="highlight-item">
                <div className="icon"><i className={`bi ${fact.icon}`} aria-hidden="true" /></div>
                <h3>{fact.value} {fact.label}</h3>
                <p>{fact.detail}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
      {featuredAgenda && (() => {
        const date = eventDateParts(featuredAgenda.waktu_mulai);
        return (
          <div className="event-banner">
            <div className="container">
              <div className="row align-items-center">
                <div className="col-md-2"><div className="event-date"><span className="month">{date.month}</span><span className="day">{date.day}</span></div></div>
                <div className="col-md-8">
                  <h3>{featuredAgenda.nama}</h3>
                  {featuredAgenda.keterangan && <p>{featuredAgenda.keterangan}</p>}
                  <p className="event-place">{date.time} · {featuredAgenda.tempat}</p>
                </div>
                <div className="col-md-2"><Link className="btn-register" to="/agenda">Semua agenda</Link></div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}

function HomeStory({ profile }) {
  const description = profile?.tentang && profile.tentang.toLowerCase() !== "belum tersedia"
    ? profile.tentang
    : PENGANTAR;
  return (
    <section className="home-story about section" aria-labelledby="home-story-title">
      <div className="container">
        <div className="row gy-5">
          <div className="col-lg-6">
            <div className="content">
              <h2 id="home-story-title">Pengasuhan yang menumbuhkan kemandirian</h2>
              <p>{description}</p>
              <div className="stats-row">
                {PANTI_FACTS.slice(3).map((fact) => (
                  <div className="stat-item" key={fact.label}>
                    <div className="number">{fact.value}</div>
                    <div className="label">{fact.label}</div>
                    <p>{fact.detail}</p>
                  </div>
                ))}
              </div>
              <Link className="btn-learn-more" to="/profil">
                Kenali perjalanan panti
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="image-wrapper home-story-art" aria-hidden="true">
              <span className="home-story-sun">✳</span>
              <span className="home-story-stem" />
              <span className="home-story-leaf home-story-leaf-one" />
              <span className="home-story-leaf home-story-leaf-two" />
              <span className="home-story-ground" />
              <div className="experience-badge"><div className="years">1996</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HighlightStats({ profile }) {
  const items = (profile?.angka_penting || []).filter((item) => {
    const label = String(item.label || "").trim();
    const nilai = String(item.nilai || "").trim();
    return label && nilai &&
      label.toLowerCase() !== "belum tersedia" &&
      nilai.toLowerCase() !== "belum tersedia";
  }).slice(0, 3);
  if (!items.length) return null;
  return (
    <section className="home-stats" aria-label="Informasi penting tentang panti">
      {items.map((item, index) => (
        <div className="home-stat" key={item.label}>
          <span className="home-stat-index" aria-hidden="true">0{index + 1}</span>
          <strong>{item.nilai}</strong>
          <span className="home-stat-label">{item.label}</span>
        </div>
      ))}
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
      <div className="container section-title"><h2>Cerita keseharian</h2></div>
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <div className="content-wrapper">
              <div className="section-tag">Ruang tumbuh dan belajar</div>
              <h2>Ruang untuk tumbuh, belajar, dan berbagi</h2>
              <p className="description">Tumbuh dengan pendampingan</p>
            </div>
          </div>
          <div className="col-lg-6">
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

function SupporterBanner() {
  return (
    <section className="supporter-banner call-to-action section light-background" aria-labelledby="supporter-banner-title">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-5"><h2 id="supporter-banner-title">Didukung &amp; Berafiliasi Dengan</h2></div>
          <div className="col-lg-7">
            <div className="supporter-logo-grid">
              {[1, 2, 3].map((item) => (
                <div className="supporter-logo-slot" key={item} aria-label={`Template logo ${item}`}>
                  <span>Logo {item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HomeNewsCards({ items }) {
  return (
    <div className="row gy-5">
      {items.map((item) => (
        <div className="col-xl-4 col-md-6" key={item.id}>
          <Link className="post-box" to={`/berita/${item.slug}`}>
            {item.gambar_sampul && <div className="post-img"><img src={item.gambar_sampul} className="img-fluid" alt={item.judul} loading="lazy" /></div>}
            <div className="meta"><span className="post-date">{fmtTanggal(item.tanggal_terbit)}</span></div>
            <h3 className="post-title">{item.judul}</h3>
            <p>{item.ringkasan}</p>
          </Link>
        </div>
      ))}
    </div>
  );
}

function HomeAgendaSection({ state }) {
  const allItems = getResults(state);
  const items = allItems.slice(1);
  return (
    <section className="section events home-agenda">
      <div className="container section-title">
        <h2>Agenda mendatang</h2>
        <p>Jangan lewatkan</p>
        {allItems.length === 0 && <Link className="section-link" to="/agenda">Semua agenda <span aria-hidden="true">→</span></Link>}
      </div>
      <div className="container">
        {state.loading ? <p className="state">Memuat agenda…</p>
          : state.error ? <p className="state error">Data agenda belum dapat dimuat.</p>
            : allItems.length === 0 ? <p className="empty-state">Belum ada agenda.</p>
              : <div className="row g-4">
                {items.map((item) => {
                  const date = eventDateParts(item.waktu_mulai);
                  return (
                    <div className="col-lg-6" key={item.id}>
                      <article className="event-card">
                        <div className="event-date"><span className="month">{date.month}</span><span className="day">{date.day}</span><span className="year">{date.year}</span></div>
                        <div className="event-content">
                          <h3>{item.nama}</h3>
                          {item.keterangan && <p>{item.keterangan}</p>}
                          <div className="event-meta">
                            <div className="meta-item"><i className="bi bi-clock" aria-hidden="true" /><span>{date.time}</span></div>
                            <div className="meta-item"><i className="bi bi-geo-alt" aria-hidden="true" /><span>{item.tempat}</span></div>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>}
      </div>
    </section>
  );
}

export default function Beranda() {
  const profil = useFetch("/profil/");
  const agenda = useFetch("/agenda/?waktu=akan-datang");
  useTitle("Beranda", profil.data?.tagline || profil.data?.tentang || PENGANTAR);
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }, []);
  return (
    <div className="home-page">
      <HomeHero profile={profil.data} agendaState={agenda} />
      <HomeStory profile={profil.data} />
      <BerandaSection path="/layanan/" judul="Layanan dan pembinaan" eyebrow="Apa yang kami jalankan" itemName="layanan" tautan="/layanan" className="home-layanan featured-programs">
        {(items) => {
          const [featured, ...rest] = items;
          return (
            <div className="featured-programs-wrapper">
              <div className="programs-showcase">
                <Link className="program-card featured-program" to={`/layanan/${featured.slug}`}>
                  <div className="card-image">{featured.gambar ? <img src={featured.gambar} alt={featured.nama} loading="lazy" /> : <div className="service-image-fallback" aria-hidden="true"><i className="bi bi-book-half" /></div>}</div>
                  <div className="card-content">
                    <div className="program-category">Program</div>
                    <h3>{featured.nama}</h3>
                    <p>{featured.ringkasan}</p>
                    <div className="card-footer"><span className="learn-more">Lihat program</span></div>
                  </div>
                </Link>
                {rest.length > 0 && <div className="programs-list">
                {rest.map((item) => (
                  <Link className="program-item" to={`/layanan/${item.slug}`} key={item.id}>
                    <div className="item-visual">{item.gambar ? <img src={item.gambar} alt={item.nama} loading="lazy" /> : <div className="service-image-fallback" aria-hidden="true"><i className="bi bi-book-half" /></div>}</div>
                    <div className="item-details"><div className="item-category">Program</div><h4>{item.nama}</h4><p>{item.ringkasan}</p><div className="item-info"><span>Lihat program</span></div></div>
                    <div className="item-action"><i className="bi bi-arrow-right-circle" aria-hidden="true" /></div>
                  </Link>
                ))}
                </div>}
              </div>
            </div>
          );
        }}
      </BerandaSection>
      <HomeMoments />
      <SupporterBanner />
      <BerandaSection path="/berita/?page=1" judul="Berita terbaru" eyebrow="Kabar panti" itemName="berita" tautan="/berita" className="home-news recent-news">
        {(items) => <HomeNewsCards items={items} />}
      </BerandaSection>
      <HomeAgendaSection state={agenda} />
    </div>
  );
}




