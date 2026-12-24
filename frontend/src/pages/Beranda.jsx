import { useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import { AgendaItem, BeritaCard, LayananCard } from "./Cards.jsx";

const PENGANTAR = "Melalui kasih sayang, pendidikan, dan pembinaan yang berkelanjutan, kami berkomitmen untuk tumbuh kembang anak-anak yatim dan dhuafa.";

function BerandaSection({ path, judul, eyebrow, itemName, tautan, className = "", children }) {
  const state = useFetch(path);
  return (
    <section className={`section ${className}`}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-eyebrow">{eyebrow}</span>
            <h2>{judul}</h2>
          </div>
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

function HomeHero({ profile }) {
  return (
    <section id="hero" className="hero section sprout-home-hero">
      <div className="container">
        <div className="hero-shapes" aria-hidden="true">
          <span className="blob blob-1" />
          <span className="blob blob-2" />
          <span className="dot-ring" />
          <i className="bi bi-flower1 doodle d-1" />
          <i className="bi bi-brightness-high doodle d-2" />
        </div>
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9 text-center hero-copy">
            <span className="hand kicker">{profile?.organisasi_induk || "Panti Asuhan Yatim Putri 'Aisyiyah II Kadipiro"}</span>
            <h1>Menumbuhkan, <span>Mendidik, Mendampingi.</span></h1>
            <p>{profile?.tagline && profile.tagline.toLowerCase() !== "belum tersedia" ? profile.tagline : PENGANTAR}</p>
            <div className="hero-actions">
              <Link to="/donasi" className="btn-sprout">Dukung panti</Link>
              <Link to="/profil" className="btn-sprout ghost">Kenali panti</Link>
            </div>
          </div>
        </div>
        <div className="photo-tickets">
          <div className="ticket-wrap w-left">
            <figure className="ticket scallop-top">
              <img src="/sprout-template/Sprout/assets/img/education/kindergarten-5.webp" alt="Suasana kegiatan edukatif" />
              <figcaption className="hand">belajar bersama</figcaption>
            </figure>
          </div>
          <div className="ticket-wrap w-center">
            <figure className="ticket scallop-top">
              <img src="/sprout-template/Sprout/assets/img/education/kindergarten-15.webp" alt="Suasana kegiatan bersama" />
              <figcaption className="hand">tumbuh bersama</figcaption>
            </figure>
            <span className="sticker">Mendampingi sejak 1996</span>
          </div>
          <div className="ticket-wrap w-right">
            <figure className="ticket scallop-top">
              <img src="/sprout-template/Sprout/assets/img/education/kindergarten-1.webp" alt="Suasana pembelajaran" />
              <figcaption className="hand">bermain dan berkarya</figcaption>
            </figure>
          </div>
        </div>
        <div className="hero-facts" aria-label="Informasi singkat panti">
          {[
            { icon: "bi-people", value: "27+", label: "Anak Asuh Dibina", detail: "Anak-anak yatim dan dhuafa yang kami bina" },
            { icon: "bi-award", value: "11+", label: "Pengurus Aktif", detail: "Pengurus dan relawan yang berdedikasi" },
            { icon: "bi-calendar3", value: "5+", label: "Program & Kegiatan", detail: "Program pendidikan, keagamaan dan sosial" },
            { icon: "bi-heart", value: "14+", label: "Donatur & Sahabat", detail: "Sahabat baik yang telah percaya dan mendukung" },
            { icon: "bi-globe", value: "3982", label: "Total Pengunjung", detail: "Orang yang mengunjungi website ini" },
          ].map((fact) => (
            <article className="hero-fact" key={fact.label}>
              <i className={`bi ${fact.icon}`} aria-hidden="true" />
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
              <small>{fact.detail}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeStory({ profile }) {
  const description = profile?.tentang && profile.tentang.toLowerCase() !== "belum tersedia"
    ? profile.tentang
    : PENGANTAR;
  return (
    <section className="home-story" aria-labelledby="home-story-title">
      <div className="home-story-art" aria-hidden="true">
        <span className="home-story-sun">✳</span>
        <span className="home-story-stem" />
        <span className="home-story-leaf home-story-leaf-one" />
        <span className="home-story-leaf home-story-leaf-two" />
        <span className="home-story-ground" />
        <span className="home-story-year">1996</span>
      </div>
      <div className="home-story-copy">
        <span className="section-eyebrow">Ruang tumbuh dan belajar</span>
        <h2 id="home-story-title">Pengasuhan yang menumbuhkan kemandirian</h2>
        <p>{description}</p>
        <Link className="home-story-link" to="/profil">Kenali perjalanan panti <span aria-hidden="true">→</span></Link>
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
    { title: "Belajar bersama", detail: "Tumbuh dengan pendampingan", image: "/sprout-template/Sprout/assets/img/education/kindergarten-2.webp", className: "home-moment-small home-moment-left" },
    { title: "Berkarya dan merawat", detail: "Belajar mandiri setiap hari", image: "/sprout-template/Sprout/assets/img/education/kindergarten-8.webp", className: "home-moment-main" },
    { title: "Bermain bersama", detail: "Ruang aman untuk berkembang", image: "/sprout-template/Sprout/assets/img/education/kindergarten-14.webp", className: "home-moment-small home-moment-right" },
  ];
  return (
    <section className="home-moments" aria-label="Kegiatan dan keseharian">
      <div className="home-moments-inner">
        <div className="home-moments-heading">
          <span className="section-eyebrow">Cerita keseharian</span>
          <h2>Ruang untuk tumbuh, belajar, dan berbagi</h2>
        </div>
        <div className="home-moments-gallery">
          {moments.map((moment) => (
            <figure className={`home-moment ${moment.className}`} key={moment.title}>
              <img src={moment.image} alt={moment.title} loading="lazy" />
              <figcaption><strong>{moment.title}</strong><span>{moment.detail}</span></figcaption>
            </figure>
          ))}
          <span className="home-moments-stamp">Tumbuh<br />bersama</span>
        </div>
      </div>
    </section>
  );
}

function SupporterBanner() {
  return (
    <section className="supporter-banner" aria-labelledby="supporter-banner-title">
      <h2 id="supporter-banner-title">Didukung &amp; Berafiliasi Dengan</h2>
      <div className="supporter-logo-grid">
        {[1, 2, 3].map((item) => (
          <div className="supporter-logo-slot" key={item} aria-label={`Template logo ${item}`}>
            <span>Logo {item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Beranda() {
  const profil = useFetch("/profil/");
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
      <HomeHero profile={profil.data} />
      <HomeMoments />
      <SupporterBanner />
      <HomeStory profile={profil.data} />
      <BerandaSection path="/layanan/" judul="Layanan dan pembinaan" eyebrow="Apa yang kami jalankan" itemName="layanan" tautan="/layanan" className="home-layanan">
        {(items) => <div className="grid">{items.map((l) => <LayananCard key={l.id} l={l} />)}</div>}
      </BerandaSection>
      <BerandaSection path="/berita/?page=1" judul="Berita terbaru" eyebrow="Kabar panti" itemName="berita" tautan="/berita" className="home-news">
        {(items) => <div className="grid">{items.map((b) => <BeritaCard key={b.id} b={b} />)}</div>}
      </BerandaSection>
      <BerandaSection path="/agenda/?waktu=akan-datang" judul="Agenda mendatang" eyebrow="Jangan lewatkan" itemName="agenda" tautan="/agenda" className="home-agenda">
        {(items) => <ul className="plain">{items.map((a) => <AgendaItem key={a.id} a={a} />)}</ul>}
      </BerandaSection>
    </div>
  );
}




