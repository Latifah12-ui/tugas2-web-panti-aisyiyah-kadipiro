import { Link } from "react-router-dom";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";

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

function StrukturNode({ jabatan, nama }) {
  return (
    <article className="structure-node">
      <h3>{jabatan}</h3>
      <p>{nama}</p>
    </article>
  );
}

function StrukturKepengurusan() {
  const divisions = [
    { jabatan: "Layanan Pendidikan", nama: "Andjar Miharsih, S.Pd., M.Pd." },
    { jabatan: "Layanan Humas", nama: "Dwi Purnomo, S.Sos." },
    {
      jabatan: "Layanan Kesehatan & Konseling",
      nama: "Mulyaningsih, S.Kep., Ns., M.Kep.; Dr. Murfiah Dewi Wulandari, M.Psi.",
    },
    {
      jabatan: "Kerumahtanggaan",
      nama: "Mahmudi, S.Ag.; Hj. Sri Sukati, S.Pd.; Hj. Hindun Zulaikha",
    },
    {
      jabatan: "Usaha Ekonomi Produktif (UEP)",
      nama: "H. Sukardi Sugeng Rahmat, S.Kep., MPH.",
    },
  ];

  return (
    <section className="structure-section" aria-labelledby="struktur-kepengurusan">
      <div className="structure-heading">
        <span className="profile-eyebrow">Organisasi Panti</span>
        <h2 id="struktur-kepengurusan">Struktur Kepengurusan</h2>
      </div>

      <div className="structure-chart" role="group" aria-label="Diagram struktur kepengurusan panti">
        <div className="structure-top">
          <StrukturNode jabatan="Ketua Panti" nama="Dra. Elly Elliyun" />
          <div className="structure-connector structure-connector-single" aria-hidden="true" />
          <StrukturNode jabatan="Wakil Ketua Panti" nama="Sutan Muda Faisal, S.Ag., M.Ag." />
        </div>

        <div className="structure-branch-link" aria-hidden="true" />
        <div className="structure-branches">
          <div className="structure-side structure-side-left">
            <StrukturNode jabatan="Bendahara I" nama="Sukardi Sugeng Rahmat, S.Kep., M.Kes." />
            <StrukturNode jabatan="Bendahara II" nama="Dra. Sri Lestari" />
          </div>
          <div className="structure-side structure-side-right">
            <StrukturNode jabatan="Sekretaris" nama="Afifaturrauf, S.Pd." />
          </div>
        </div>

        <div className="structure-divisions-link" aria-hidden="true" />
        <div className="structure-divisions">
          {divisions.map((division) => (
            <div className="structure-division" key={division.jabatan}>
              <StrukturNode jabatan={division.jabatan} nama={division.nama} />
            </div>
          ))}
        </div>
      </div>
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
        <section className="profile-intro">
          <div className="profile-intro-copy">
            <span className="profile-eyebrow">Tentang</span>
            <h1>{p.nama || "Profil Panti"}</h1>
            {available(p.tentang) && <p className="profile-description">{p.tentang}</p>}
            <div className="profile-actions">
              <Link className="profile-button profile-button-primary" to="/donasi">Donasi Sekarang</Link>
              <Link className="profile-button profile-button-secondary" to="/layanan">Lihat Program Kami <span aria-hidden="true">›</span></Link>
            </div>
          </div>
          <div className="profile-photo-wrap">
            {p.gambar_utama ? <img className="profile-photo" src={p.gambar_utama} alt={`Gedung ${p.nama || "panti"}`} />
              : <div className="profile-photo-placeholder" aria-label="Foto panti belum tersedia">Panti</div>}
            {highlights.slice(0, 1).map((item) => <div className="profile-photo-badge" key={item.label}>
              <span className="profile-badge-icon" aria-hidden="true">A</span><span><strong>{item.nilai}</strong><small>{item.label}</small></span>
            </div>)}
          </div>
        </section>

        <section className="profile-highlights" aria-label="Informasi singkat">
          {highlights.slice(0, 3).map((item, index) => <InfoCard key={item.label} icon={String(index + 1).padStart(2, "0")} title={item.label}>{item.nilai}</InfoCard>)}
          {extraFacts.map((fact) => <InfoCard key={fact.title} icon={fact.icon} title={fact.title}>{fact.text}</InfoCard>)}
        </section>

        <section className="profile-details" aria-label="Detail profil">
          {!available(p.visi) && !p.misi_list?.some(available) && <article className="profile-detail-card"><span className="profile-detail-index" aria-hidden="true">01</span><h2>Visi &amp; Misi</h2><p>Informasi visi dan misi belum tersedia.</p></article>}
          {available(p.visi) && <article className="profile-detail-card profile-vision-card">
            <span className="profile-detail-index" aria-hidden="true">01</span>
            <h2>Visi</h2><p>{p.visi}</p>
          </article>}
          {p.misi_list?.some(available) && <article className="profile-detail-card profile-mission-card">
            <span className="profile-detail-index" aria-hidden="true">02</span>
            <h2>Misi</h2><ol>{p.misi_list.filter(available).map((m, i) => <li key={i}>{m}</li>)}</ol>
          </article>}
          {(available(p.tentang) || available(p.alamat) || available(p.telepon) || available(p.email)) && <article className="profile-detail-card profile-other-card">
            <span className="profile-detail-index" aria-hidden="true">03</span>
            <h2>Tentang Kami</h2>
            {available(p.tentang) && <p>{p.tentang}</p>}
            {available(p.alamat) && <p><strong>Alamat:</strong> {p.alamat}</p>}
            {available(p.telepon) && <p><strong>Telepon:</strong> {p.telepon}</p>}
            {available(p.email) && <p><strong>Email:</strong> {p.email}</p>}
          </article>}
        </section>

        {available(p.tagline) && <section className="profile-motto">
          <span className="profile-eyebrow">Moto Kami</span>
          <h2>“{p.tagline}”</h2>
        </section>}
        <StrukturKepengurusan />
      </>;
    }}</Status>
  </div>;
}


