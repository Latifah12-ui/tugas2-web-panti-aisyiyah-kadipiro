import { Link } from "react-router-dom";
import { fmtTanggal, fmtWaktu } from "../components/Status.jsx";

export const LayananCard = ({ l }) => (
  <Link to={`/layanan/${l.slug}`} className="service-card">
    <div className="service-card-media">
      {l.gambar
        ? <img src={l.gambar} alt={l.nama} loading="lazy" />
        : <div className="service-image-fallback" aria-hidden="true"><i className="bi bi-book-half" /></div>}
      <span className="service-card-label">Program</span>
    </div>
    <div className="service-card-body">
      <h3>{l.nama}</h3>
      <p>{l.ringkasan}</p>
      <span className="service-card-link">Lihat program <i className="bi bi-arrow-up-right" aria-hidden="true" /></span>
    </div>
  </Link>
);
export const BeritaCard = ({ b }) => (
  <Link to={`/berita/${b.slug}`} className="card">
    {b.gambar_sampul && <img src={b.gambar_sampul} alt={b.judul} loading="lazy" />}
    <small>{fmtTanggal(b.tanggal_terbit)}</small><h3>{b.judul}</h3><p>{b.ringkasan}</p>
  </Link>
);
export const AgendaItem = ({ a }) => (
  <li className="agenda"><strong>{a.nama}</strong><br /><small>{fmtWaktu(a.waktu_mulai)} · {a.tempat}</small>
    {a.keterangan && <p>{a.keterangan}</p>}</li>
);
