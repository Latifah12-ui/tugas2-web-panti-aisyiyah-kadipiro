import { useState } from "react";
import { api, ApiError } from "../api.js";
import { useFetch, useTitle } from "../hooks.js";
import Status from "../components/Status.jsx";

const KOSONG = { nama: "", email: "", subjek: "", pesan: "" };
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
    <label>{label}
      <Tag value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} />
      {errors[name]?.map((m) => <span className="err" key={m}>{m}</span>)}
    </label>);

  return (<>
    <h1>Kontak</h1>
    <Status state={profil}>{(p) => (<p className="pre">
      {p.alamat}{p.jam_layanan && `\nJam layanan: ${p.jam_layanan}`}{p.telepon && `\nTelepon: ${p.telepon}`}{p.email && `\nEmail: ${p.email}`}</p>)}</Status>
    <section className="contact-layout">
      <div className="contact-form-panel">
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
  </>);
}
