import { useState } from "react";
import { api, ApiError } from "../api.js";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";

const KOSONG = { nama: "", email: "", subjek: "", pesan: "" };
const KONTAK_WA = [
  { nama: "Elly Elliyun", jabatan: "Ketua Panti", nomor: "08122647272", url: "https://wa.me/628122647272" },
  { nama: "Sutrisno", jabatan: "Pengasuh", nomor: "0895800709434", url: "https://wa.me/62895800709434" },
];
const MAPS_URL = "https://maps.google.com/?cid=11640425788741347173&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzEAIYBCAA";
const MAPS_EMBED_URL = "https://maps.google.com/maps?cid=11640425788741347173&output=embed";

export default function Kontak() {
  useTitle("Kontak", "Alamat, kontak resmi, dan formulir pesan.");
  const profil = useFetch("/profil/");
  const [form, setForm] = useState(KOSONG);
  const [errors, setErrors] = useState({});
  const [sukses, setSukses] = useState(false);
  const [busy, setBusy] = useState(false);
  const [umum, setUmum] = useState("");

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({}); setSukses(false); setUmum("");
    try { await api("/pesan/", { method: "POST", body: form }); setForm(KOSONG); setSukses(true); }
    catch (err) {
      if (err instanceof ApiError && err.status === 400) setErrors(err.data);
      else if (err.status === 429) setUmum("Terlalu banyak pesan. Coba lagi nanti.");
      else setUmum("Pesan gagal dikirim. API tidak bisa diakses.");
    } finally { setBusy(false); }
  };
  const field = (name, label, Tag = "input", props = {}) => (
    <label className="contact-field">{label}
      <Tag className="form-control" value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} />
      {errors[name]?.map((m) => <span className="err" key={m}>{m}</span>)}
    </label>);

  return (<section className="contact section contact-page"><div className="container">
    <header className="contact-page-heading page-hero-banner">
      <span className="contact-page-eyebrow">Kami siap membantu</span>
      <h1>Hubungi Panti</h1>
      <p>Silakan hubungi pengurus atau kirim pesan melalui formulir. Kami akan membantu menjawab pertanyaan Anda.</p>
    </header>
    <Status state={profil}>{(p) => (
      <div className="contact-info-grid" aria-label="Informasi kontak panti">
        <article className="contact-info-card">
          <span className="contact-info-icon"><i className="bi bi-geo-alt-fill" aria-hidden="true" /></span>
          <div><span className="contact-info-label">Alamat</span><p><a href={MAPS_URL} target="_blank" rel="noreferrer">{p.alamat}</a></p></div>
        </article>
        {p.jam_layanan && <article className="contact-info-card">
          <span className="contact-info-icon"><i className="bi bi-clock-fill" aria-hidden="true" /></span>
          <div><span className="contact-info-label">Jam layanan</span><p>{p.jam_layanan}</p></div>
        </article>}
        {p.telepon && <article className="contact-info-card">
          <span className="contact-info-icon"><i className="bi bi-telephone-fill" aria-hidden="true" /></span>
          <div><span className="contact-info-label">Telepon</span><p>{p.telepon}</p></div>
        </article>}
        {p.email && <article className="contact-info-card">
          <span className="contact-info-icon"><i className="bi bi-envelope-fill" aria-hidden="true" /></span>
          <div><span className="contact-info-label">Email</span><p><a href={`mailto:${p.email}`}>{p.email}</a></p></div>
        </article>}
      </div>
    )}</Status>
    <section className="contact-whatsapp" aria-labelledby="contact-whatsapp-title">
      <div className="contact-whatsapp-heading"><span>Kontak langsung</span><h2 id="contact-whatsapp-title">Hubungi pengurus lewat WhatsApp</h2></div>
      <div className="contact-whatsapp-grid">
        {KONTAK_WA.map((person) => <article className="contact-whatsapp-card" key={person.nama}>
          <div><strong>{person.nama}</strong><span>{person.jabatan}</span><small>{person.nomor}</small></div>
          <a href={person.url} target="_blank" rel="noreferrer"><i className="bi bi-whatsapp" aria-hidden="true" /> WhatsApp</a>
        </article>)}
      </div>
    </section>
    <section className="contact-layout">
      <div className="contact-form-panel form-wrapper">
        <h2>Kirim pesan</h2>
        <form className="form" onSubmit={submit} noValidate>
          {field("nama", "Nama")}{field("email", "Email", "input", { type: "email" })}
          {field("subjek", "Subjek")}{field("pesan", "Pesan", "textarea", { rows: 5 })}
          <button disabled={busy}>{busy ? "Mengirim…" : "Kirim"}</button>
          {sukses && <p className="ok">Pesan terkirim. Terima kasih.</p>}
          {umum && <p className="err">{umum}</p>}
        </form>
      </div>
      <div className="map-section">
        <h2>Lokasi panti</h2>
        <div className="map-frame">
          <iframe
            title="Peta lokasi panti di Google Maps"
            src={MAPS_EMBED_URL}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <a className="map-link" href={MAPS_URL} target="_blank" rel="noreferrer">
          Buka lokasi di Google Maps
        </a>
      </div>
    </section>
  </div></section>);
}
