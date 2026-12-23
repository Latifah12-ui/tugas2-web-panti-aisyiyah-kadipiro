import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import { AgendaItem, BeritaCard, LayananCard } from "./Cards.jsx";

const SALAM = "Generasi Qur'ani, Mandiri & Berakhlak Mulia";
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
    <section className="home-hero" style={profile?.gambar_utama ? { "--home-photo": `url("${profile.gambar_utama}")` } : undefined}>
      <div className="home-hero-copy">
        <span className="home-welcome-badge">Panti Asuhan Yatim Putri Aisyiyah II Kadipiro</span>
        <h1>Menumbuhkan,<br /><span>mendidik, mendampingi.</span></h1>
        <p className="home-tagline">{profile?.tagline && profile.tagline.toLowerCase() !== "belum tersedia" ? profile.tagline : PENGANTAR}</p>
        <div className="home-actions">
          <Link className="home-button home-button-donate" to="/donasi">Bantu mereka sekarang</Link>
          <Link className="home-button home-button-learn" to="/profil">Pelajari lebih lanjut <span aria-hidden="true">›</span></Link>
        </div>
        <div className="home-slide-dots" aria-hidden="true"><span /><i /></div>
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

export default function Beranda() {
  const profil = useFetch("/profil/");
  useTitle("Beranda", profil.data?.tagline || profil.data?.tentang || PENGANTAR);
  return (
    <div className="home-page">
      <HomeHero profile={profil.data} />
      <HighlightStats profile={profil.data} />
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




