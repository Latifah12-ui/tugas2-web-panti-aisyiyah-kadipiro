import { useTitle } from "../hooks.js";

const FILE_DOKUMEN = import.meta.glob("../assets/dokumen-agenda/*.pdf", {
  eager: true,
  query: "?url",
  import: "default",
});

function namaDokumen(path) {
  return path.split("/").at(-1)
    .replace(/\.pdf$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
}

export default function Unduhan() {
  useTitle("Unduhan", "Dokumen PDF untuk diunduh.");
  const dokumen = Object.entries(FILE_DOKUMEN).map(([path, url]) => ({
    nama: namaDokumen(path),
    url,
  }));

  return (
    <section className="downloads-page section" aria-labelledby="downloads-title">
      <div className="container">
        <div className="section-title page-hero-banner">
          <span>Dokumen kegiatan panti</span>
          <h1 id="downloads-title">Unduhan Dokumen</h1>
          <p>Dokumen PDF kegiatan panti dapat diunduh di sini.</p>
        </div>
        <section className="agenda-documents" aria-label="Dokumen PDF">
          {dokumen.length
            ? <ul className="agenda-document-list">
                {dokumen.map((item) => (
                  <li className="agenda-document-item" key={item.url}>
                    <i className="bi bi-file-earmark-pdf" aria-hidden="true" />
                    <span>{item.nama}</span>
                    <a href={item.url} download aria-label={`Unduh ${item.nama}`}>
                      <i className="bi bi-download" aria-hidden="true" /> Unduh PDF
                    </a>
                  </li>
                ))}
              </ul>
            : <p className="agenda-documents-empty">Belum ada dokumen PDF untuk diunduh.</p>}
        </section>
      </div>
    </section>
  );
}
