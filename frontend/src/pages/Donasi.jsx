import { useFetch, useTitle } from "../hooks.js";
import Status, { fmtTanggal } from "../components/Status.jsx";

const formatJumlah = (jumlah) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(Number(jumlah));

function KebutuhanCard({ item }) {
  const persentase = Math.min(100, Math.max(0, Number(item.persentase) || 0));
  const terpenuhi = item.status === "terpenuhi";
  return (
    <article className="card need-card">
      <div className="row">
        <h3>{item.nama}</h3>
        <span className={`need-priority priority-${item.prioritas}`}>{item.prioritas_label}</span>
      </div>
      {item.deskripsi && <p>{item.deskripsi}</p>}
      <div className="need-progress"
        role="progressbar"
        aria-label={`Progres kebutuhan ${item.nama}`}
        aria-valuenow={persentase}
        aria-valuemin="0"
        aria-valuemax="100">
        <span style={{ width: `${persentase}%` }} />
      </div>
      <p className="need-amount">
        Terkumpul {formatJumlah(item.jumlah_terpenuhi)} dari {formatJumlah(item.jumlah_dibutuhkan)} {item.satuan}
      </p>
      <p className={terpenuhi ? "need-status complete" : "need-status"}>
        {terpenuhi ? "Kebutuhan terpenuhi" : "Masih dibutuhkan"}
      </p>
      <small>Diperbarui {fmtTanggal(item.diperbarui)}</small>
    </article>
  );
}

function CaraDonasiCard({ item }) {
  return (
    <article className="card donation-method">
      <h3>{item.nama}</h3>
      {item.gambar_qr && <img className="donation-qr" src={item.gambar_qr} alt={`Kode QR ${item.nama}`} />}
      <p className="pre">{item.instruksi}</p>
      <small>Diperbarui {fmtTanggal(item.diperbarui)}</small>
    </article>
  );
}

export default function Donasi() {
  const kebutuhan = useFetch("/kebutuhan-donasi/");
  const caraDonasi = useFetch("/cara-donasi/");
  useTitle(
    "Donasi",
    "Lihat kebutuhan yang dipublikasikan pengurus dan informasi cara berdonasi secara resmi."
  );

  return (
    <>
      <section className="hero">
        <h1>Donasi & Kebutuhan</h1>
        <p>
          Lihat kebutuhan yang telah diverifikasi pengurus dan pilihan donasi resmi yang tersedia.
          Informasi diperbarui oleh pengurus panti.
        </p>
      </section>
      <section>
        <h2>Kebutuhan panti</h2>
        <Status state={kebutuhan}>{(items) => items.length
          ? <div className="grid">{items.map((item) => <KebutuhanCard key={item.id} item={item} />)}</div>
          : <p className="state">Informasi kebutuhan belum tersedia.</p>}</Status>
      </section>
      <section id="cara-donasi">
        <h2>Cara berdonasi</h2>
        <Status state={caraDonasi}>{(items) => items.length
          ? <div className="grid">{items.map((item) => <CaraDonasiCard key={item.id} item={item} />)}</div>
          : <p className="state">Informasi kanal donasi resmi belum tersedia.</p>}</Status>
      </section>
    </>
  );
}
