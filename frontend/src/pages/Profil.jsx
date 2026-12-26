import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";
import "./profil-perbaikan.css";

const LEGALITAS = [
  { title: "Pengesahan badan hukum", number: "AHU-88.AH.01.07 Tahun 2010", detail: "Menteri Hukum dan HAM Republik Indonesia · 23 Juni 2010" },
  { title: "Surat keputusan", number: "K/162-IK/71/MS", detail: "7 September 1971 · K.H. Dr. Idham Cholid" },
  { title: "Tanda daftar LKSA", number: "So.11/624/I/2024", detail: "Dinas Sosial Kota Surakarta · Berlaku sampai 18 Januari 2027" },
  { title: "Akreditasi panti", number: "Peringkat A · Sangat Baik", detail: "Sertifikat 1290.SA-LKSA.A/2024 · Berlaku sampai 6 September 2029" },
];

const MITRA = [
  "SD Muhammadiyah 22 Sruni Surakarta",
  "SMP Muhammadiyah 2 Surakarta",
  "SMK Muhammadiyah 4 Surakarta",
  "SMK Muhammadiyah 5 Surakarta",
  "SMK Negeri 7 Surakarta",
  "Universitas Muhammadiyah Surakarta · Prodi PGSD",
  "Universitas Muhammadiyah PKU Surakarta",
  "Universitas 'Aisyiyah Kota Surakarta",
  "Lembaga Koordinasi Kesejahteraan Sosial Kota Surakarta",
  "Forum Lembaga Kesejahteraan Sosial Anak",
];

const FASILITAS = [
  { src: "/profil/fasilitas/gedung-panti.jpeg", alt: "Tampak depan gedung panti", caption: "Gedung panti" },
  { src: "/profil/fasilitas/masjid-panti.jpeg", alt: "Ruang masjid panti", caption: "Masjid" },
  { src: "/profil/fasilitas/aula-panti.jpeg", alt: "Aula panti", caption: "Aula" },
  { src: "/profil/fasilitas/kamar-panti.jpeg", alt: "Kamar tidur panti", caption: "Kamar tidur" },
  { src: "/profil/fasilitas/perpustakaan-panti.jpeg", alt: "Rak buku perpustakaan panti", caption: "Perpustakaan" },
];

function available(value) {
  return Boolean(value && value.trim() && value.trim().toLowerCase() !== "belum tersedia");
}

function InfoCard({ icon, title, children }) {
  if (!children) return null;
  return <article className="profile-info-card">
    <span className="profile-info-icon" aria-hidden="true">{icon}</span>
    <div><h3>{title}</h3><p>{children}</p></div>
  </article>;
}

function initials(nama) {
  return nama.split(/[\s,]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function StructurePersonCard({ person }) {
  return (
    <article className="structure-person-card" key={person.id}>
      <div className="structure-person-photo">
        {person.foto
          ? <img src={person.foto} alt={`Foto ${person.nama}`} />
          : <><span aria-hidden="true">{initials(person.nama)}</span><small>Foto belum tersedia</small></>}
      </div>
      <p className="structure-person-role">{person.jabatan}</p>
      <h4>{person.nama}</h4>
    </article>
  );
}

function StrukturKepengurusan() {
  const pengurus = useFetch("/pengurus/");
  const renderCards = (people, className = "") => (
    <div className={`structure-people-grid ${className}`}>
      {people.map((person) => <StructurePersonCard key={person.id} person={person} />)}
    </div>
  );

  return (
    <section className="structure-section" aria-labelledby="struktur-kepengurusan">
      <div className="structure-heading">
        <span className="profile-eyebrow">Organisasi Panti</span>
        <h2 id="struktur-kepengurusan">Struktur Kepengurusan</h2>
      </div>
      <Status state={pengurus} notFound={<p className="state">Data pengurus belum tersedia.</p>}>
        {(rows) => {
          const role = (jabatan) => rows.filter((person) => person.jabatan === jabatan);
          const chair = role("Ketua Panti");
          const viceChair = role("Wakil Ketua Panti");
          const secretary = role("Sekretaris");
          const treasurers = rows.filter((person) => ["Bendahara I", "Bendahara II"].includes(person.jabatan));
          const caregivers = rows.filter((person) => ["Pengasuh", "Pembantu Pengasuh"].includes(person.jabatan));
          const divisionRows = rows.filter((person) => person.jabatan === "Peksos" || person.jabatan.startsWith("Divisi") || person.jabatan === "Usaha Ekonomi Produktif (UEP)");

          return (
            <div className="org-hierarchy">
              <section className="org-chart-level org-chart-chair" aria-label="Ketua Panti">
                <h3>Ketua Panti</h3>
                {renderCards(chair)}
              </section>
              <section className="org-chart-level org-chart-vice" aria-label="Wakil Ketua Panti">
                <h3>Wakil Ketua Panti</h3>
                {renderCards(viceChair)}
              </section>
              <section className="org-chart-level org-chart-officers" aria-label="Sekretaris dan bendahara">
                <h3>Sekretaris dan Bendahara</h3>
                {renderCards([...secretary, ...treasurers])}
              </section>
              <section className="org-chart-level org-chart-units" aria-label="Pekerja sosial dan divisi">
                <h3>Pekerja Sosial dan Divisi</h3>
                {renderCards(divisionRows)}
              </section>
              <section className="org-chart-level org-chart-caregivers" aria-label="Pengasuh">
                <h3>Pengasuh</h3>
                {renderCards(caregivers)}
              </section>
            </div>
          );
        }}
      </Status>
    </section>
  );
}

export default function Profil() {
  const profil = useFetch("/profil/");
  useTitle("Profil", profil.data?.tentang);

  return <div className="profile-page">
    <Status state={profil} notFound={<p className="state">Informasi profil belum tersedia.</p>}>{(p) => {
      const highlights = (p.angka_penting || []).filter((item) => available(item.label) && available(item.nilai));
      const extraFacts = [
        available(p.sejarah) && { icon: "01", title: "Sejarah", text: p.sejarah },
        available(p.organisasi_induk) && { icon: "02", title: "Di bawah naungan", text: p.organisasi_induk },
        available(p.jam_layanan) && { icon: "03", title: "Jam layanan", text: p.jam_layanan },
      ].filter(Boolean);
      return <>
        <section className="profile-intro about section">
          <div className="profile-intro-copy content">
            <h1>{p.nama || "Profil Panti"}</h1>
            {available(p.tentang) && <p className="profile-description">{p.tentang}</p>}
          </div>
          <div className="profile-media-column">
            <div className="profile-photo-wrap image-wrapper">
              {p.gambar_utama ? <img className="profile-photo" src={p.gambar_utama} alt={`Gedung ${p.nama || "panti"}`} />
                : <div className="profile-photo-placeholder" aria-label="Foto panti belum tersedia">Panti</div>}
            </div>
            <div className="profile-actions">
              <Link className="profile-button profile-button-primary" to="/donasi">Donasi Sekarang</Link>
              <Link className="profile-button profile-button-secondary" to="/layanan">Lihat Program Kami</Link>
            </div>
          </div>
        </section>

                  <section className="profile-highlights" aria-label="Informasi singkat">
            {[
              { icon: "01", title: "Beroperasi Sejak 1996", text: "Mendampingi anak sejak 25 Desember 1996." },
              { icon: "02", title: "Di Bawah Naungan Aisyiyah", text: "Bagian dari gerakan dakwah sosial Muhammadiyah." },
              { icon: "03", title: "Komitmen Kami", text: "Membina generasi Qurani, mandiri, dan berakhlak mulia." },
            ].map((fact) => <InfoCard key={fact.title} icon={fact.icon} title={fact.title}>{fact.text}</InfoCard>)}
          </section>
        {available(p.tagline) && <section className="profile-motto">
          <span className="profile-eyebrow">Moto Kami</span>
          <h2>“{p.tagline}”</h2>
        </section>}
        
        <section className="profile-details" aria-label="Visi dan misi">
          {!available(p.visi) && !p.misi_list?.some(available) && <article className="profile-detail-card"><span className="profile-detail-index" aria-hidden="true">01</span><h2>Visi &amp; Misi</h2><p>Informasi visi dan misi belum tersedia.</p></article>}
          {available(p.visi) && <article className="profile-detail-card profile-vision-card">
            <span className="profile-detail-index" aria-hidden="true">01</span>
            <h2>Visi</h2><p>{p.visi}</p>
          </article>}
          {p.misi_list?.some(available) && <article className="profile-detail-card profile-mission-card">
            <span className="profile-detail-index" aria-hidden="true">02</span>
            <h2>Misi</h2><ol>{p.misi_list.filter(available).map((m, i) => <li key={i}>{m}</li>)}</ol>
          </article>}
        </section>
        

        <section className="profile-history" aria-labelledby="profile-history-title">
          <div className="profile-history-heading">
            <span className="profile-eyebrow">Detail Sejarah</span>
            <h2 id="profile-history-title">Sejarah Panti</h2>
          </div>
          <ol className="history-timeline" aria-label="Perjalanan sejarah panti">
            <li>
              <span className="history-timeline-point" aria-hidden="true" />
              <span className="history-timeline-year">1911</span>
              <p>Gerakan Aisyiyah mulai mengembangkan pelayanan sosial, pendidikan, dan kesehatan untuk membantu masyarakat.</p>
            </li>
            <li>
              <span className="history-timeline-point" aria-hidden="true" />
              <span className="history-timeline-year">1996</span>
              <p>PAYPA II Kadipiro didirikan Hj. Oem Rochimah, BA bersama rekan-rekan dan mulai beroperasi pada 25 Desember.</p>
            </li>
            <li>
              <span className="history-timeline-point" aria-hidden="true" />
              <span className="history-timeline-year">Berkembang</span>
              <p>Fasilitas panti dibangun bertahap, mulai dari masjid hingga gedung pertemuan.</p>
            </li>
          </ol>
          {available(p.sejarah) && <details className="history-story">
            <summary>Baca kisah sejarah selengkapnya</summary>
            <p>{p.sejarah}</p>
          </details>}
        </section>
        <section className="profile-legalitas" aria-labelledby="profile-legalitas-title">
          <div className="profile-section-heading">
            <span className="profile-eyebrow">Dokumen kelembagaan</span>
            <h2 id="profile-legalitas-title">Legalitas dan akreditasi</h2>
          </div>
          <div className="profile-legalitas-grid">
            {LEGALITAS.map((item) => <article className="profile-legalitas-card" key={item.title}>
              <h3>{item.title}</h3><strong>{item.number}</strong><p>{item.detail}</p>
            </article>)}
          </div>
        </section>
        <section className="profile-facilities" aria-labelledby="profile-facilities-title">
          <div className="profile-section-heading">
            <span className="profile-eyebrow">Ruang panti</span>
            <h2 id="profile-facilities-title">Fasilitas</h2>
          </div>
          <div className="profile-facilities-grid">
            {FASILITAS.map((item) => <figure className="profile-facility-card" key={item.src}>
              <img src={item.src} alt={item.alt} loading="lazy" />
              <figcaption>{item.caption}</figcaption>
            </figure>)}
          </div>
        </section>
        <section className="profile-partners" aria-labelledby="profile-partners-title">
          <div className="profile-section-heading">
            <span className="profile-eyebrow">Kolaborasi</span>
            <h2 id="profile-partners-title">Mitra pendidikan dan sosial</h2>
          </div>
          <ul>{MITRA.map((partner) => <li key={partner}>{partner}</li>)}</ul>
        </section>
        <StrukturKepengurusan />
      </>;
    }}</Status>
  </div>;
}


