import { Link } from "react-router-dom";
import { fmtTanggal, fmtWaktu } from "../components/Status.jsx";
import MediaImage from "../components/MediaImage.jsx";

export const LayananCard = ({ l }) => (
  <Link to={`/layanan/${l.slug}`} className="service-card">
    <div className="service-card-media">
      {l.gambar
        ? <MediaImage src={l.gambar} alt={l.nama} loading="lazy" />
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
  <Link to={`/berita/${b.slug}`} className="post-box">
    {b.gambar_sampul && <div className="post-img"><MediaImage src={b.gambar_sampul} alt={b.judul} loading="lazy" /></div>}
    <div className="meta"><span className="post-date">{fmtTanggal(b.tanggal_terbit)}</span></div>
    <h3 className="post-title">{b.judul}</h3><p>{b.ringkasan}</p>
  </Link>
);
export const AgendaItem = ({ a }) => (
  <li className="agenda event-card">
    <div className="event-content">
      <h3>{a.nama}</h3>
      <div className="event-meta">
        <div className="meta-item"><i className="bi bi-clock" aria-hidden="true" /><span>{fmtWaktu(a.waktu_mulai)}</span></div>
        {a.tempat && <div className="meta-item"><i className="bi bi-geo-alt" aria-hidden="true" /><span>{a.tempat}</span></div>}
      </div>
      {a.keterangan && <p>{a.keterangan}</p>}
    </div>
  </li>
);
