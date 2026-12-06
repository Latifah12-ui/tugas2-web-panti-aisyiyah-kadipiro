import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import { AgendaItem, BeritaCard } from "./Cards.jsx";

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
        <span className="home-welcome-badge">Selamat datang di Panti Asuhan 'Aisyiyah II Kadipiro</span>        <h1>Generasi Qur'ani,<br /><span>Mandiri &amp; Berakhlak Mulia</span></h1>
        <p className="home-tagline">{profile?.tagline && profile.tagline.toLowerCase() !== "belum tersedia" ? profile.tagline : PENGANTAR}</p>
        <div className="home-actions">
          <Link className="home-button home-button-donate" to="/donasi"><span aria-hidden="true">♡</span> Bantu mereka sekarang</Link>
          <Link className="home-button home-button-learn" to="/profil">Pelajari lebih lanjut <span aria-hidden="true">›</span></Link>
        </div>
        <div className="home-slide-dots" aria-hidden="true"><span /><i /></div>
      </div>
    </section>
  );
}

function HighlightStats() {
  const items = [
    { value: "27+", label: "Anak Asuh Dibina", note: "Anak-anak yatim dan dhuafa yang kami bina", icon: "users" },
    { value: "11+", label: "Pengurus Aktif", note: "Pengurus dan relawan yang berdedikasi", icon: "award" },
    { value: "5+", label: "Program & Kegiatan", note: "Program pendidikan, keagamaan dan sosial", icon: "calendar" },
    { value: "14+", label: "Donatur & Sahabat", note: "Sahabat baik yang telah percaya dan mendukung", icon: "heart" },
    { value: "3100", label: "Total Pengunjung", note: "Orang yang mengunjungi website ini", icon: "globe" },
  ];
  const paths = {
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    award: <><circle cx="12" cy="8" r="6" /><path d="m8.2 13.5-1.2 8 5-3 5 3-1.2-8" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" /></>,
  };
  return (
    <section className="home-stats" aria-label="Informasi penting tentang panti">
      {items.map((item) => <div className="home-stat" key={item.label}>
        <span className="home-stat-icon"><svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[item.icon]}</svg></span>
        <strong>{item.value}</strong><span className="home-stat-label">{item.label}</span>
        <small className="home-stat-note">{item.note}</small>
      </div>)}
    </section>
  );
}

export default function Beranda() {
  const profil = useFetch("/profil/");
  useTitle("Beranda", profil.data?.tagline || profil.data?.tentang || PENGANTAR);
  return (
    <div className="home-page">
      <HomeHero profile={profil.data} />
      <HighlightStats />
      <BerandaSection path="/berita/?page=1" judul="Berita terbaru" eyebrow="Kabar panti" itemName="berita" tautan="/berita" className="home-news">
        {(items) => <div className="grid">{items.map((b) => <BeritaCard key={b.id} b={b} />)}</div>}
      </BerandaSection>
      <BerandaSection path="/agenda/?waktu=akan-datang" judul="Agenda mendatang" eyebrow="Jangan lewatkan" itemName="agenda" tautan="/agenda" className="home-agenda">
        {(items) => <ul className="plain">{items.map((a) => <AgendaItem key={a.id} a={a} />)}</ul>}
      </BerandaSection>
    </div>
  );
}




