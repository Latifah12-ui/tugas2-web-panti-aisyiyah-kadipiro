import { useFetch, useTitle } from "../hooks.js";

function getItems(state) {
  const data = state.data;
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

function formatNumber(value) {
  const number = Number(value) || 0;
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(number);
}

function digitsFromPhone(phone) {
  const text = String(phone || "");
  const mobile = text.match(/(?:\+62|62|0)8\d[\d\s()-]*/);
  if (mobile) {
    const digits = mobile[0].replace(/\D/g, "");
    return digits.startsWith("0") ? `62${digits.slice(1)}`
      : digits.startsWith("62") ? digits
      : `62${digits}`;
  }
  const digits = text.replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export default function Donasi() {
  const needsState = useFetch("/kebutuhan-donasi/");
  const profileState = useFetch("/profil/");
  const needs = getItems(needsState);
  const phone = digitsFromPhone(profileState.data?.telepon);

  useTitle(
    "Donasi",
    "Lihat kebutuhan Panti Asuhan Yatim Putri Aisyiyah II Kadipiro dan hubungi pengurus melalui WhatsApp."
  );

  const openWhatsApp = (need) => {
    const itemText = need
      ? `Saya ingin membantu kebutuhan "${need.nama}"${need.satuan ? ` (${formatNumber(need.jumlah_dibutuhkan)} ${need.satuan})` : ""}.`
      : "Saya ingin membantu kebutuhan Panti Asuhan Yatim Putri Aisyiyah II Kadipiro.";
    const text = encodeURIComponent(`Assalamu'alaikum, ${itemText}`);
    window.open(phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="needs-page">
      <section className="needs-hero">
        <span className="needs-eyebrow">Dukung Panti</span>
        <h1>Kebutuhan Panti</h1>
        <p>
          Pilih kebutuhan yang ingin didukung, lalu hubungi pengurus untuk memastikan ketersediaan,
          jumlah, dan cara pemberian bantuan.
        </p>
        <button className="needs-whatsapp needs-whatsapp-primary" type="button" onClick={() => openWhatsApp(null)}>
          <span aria-hidden="true">●</span> Hubungi Pengurus via WhatsApp
        </button>
      </section>

      <section className="needs-list" aria-labelledby="needs-list-title">
        <div className="needs-list-heading">
          <div>
            <span className="needs-eyebrow">Daftar saat ini</span>
            <h2 id="needs-list-title">Apa yang dibutuhkan panti</h2>
          </div>
          <span className="needs-count">{needs.length} kebutuhan</span>
        </div>

        {needsState.loading && <p className="needs-status">Memuat kebutuhan panti…</p>}
        {needsState.error && <p className="needs-status needs-error">Daftar kebutuhan belum dapat dimuat.</p>}
        {!needsState.loading && !needsState.error && !needs.length && (
          <aside className="needs-empty" aria-label="Catatan bantuan panti">
            <span className="needs-empty-icon" aria-hidden="true">♡</span>
            <div>
              <strong>Terima kasih atas kepedulian Anda.</strong>
              <p>Saat ini belum ada kebutuhan khusus yang diumumkan. Anda tetap dapat menghubungi pengurus panti untuk menanyakan bantuan yang paling dibutuhkan.</p>
            </div>
            <button className="needs-empty-contact" type="button" onClick={() => openWhatsApp(null)}>
              Tanya kebutuhan panti
            </button>
          </aside>
        )}

        {needs.length > 0 && (
          <div className="needs-grid">
            {needs.map((need) => {
              const percentage = Math.max(0, Math.min(100, Number(need.persentase) || 0));
              return (
                <article className="needs-card" key={need.id}>
                  <div className="needs-card-top">
                    <span className={`needs-priority needs-priority-${need.prioritas}`}>
                      {need.prioritas_label || need.prioritas || "Rutin"}
                    </span>
                    {need.status === "terpenuhi" && <span className="needs-complete">Terpenuhi</span>}
                  </div>
                  <h3>{need.nama}</h3>
                  {need.deskripsi && <p className="needs-description">{need.deskripsi}</p>}
                  <dl className="needs-quantity">
                    <div>
                      <dt>Target</dt>
                      <dd>{formatNumber(need.jumlah_dibutuhkan)} {need.satuan}</dd>
                    </div>
                    <div>
                      <dt>Sudah terpenuhi</dt>
                      <dd>{formatNumber(need.jumlah_terpenuhi)} {need.satuan}</dd>
                    </div>
                  </dl>
                  <div className="needs-progress" aria-label={`${percentage}% terpenuhi`}>
                    <span style={{ width: `${percentage}%` }} />
                  </div>
                  <button className="needs-whatsapp" type="button" onClick={() => openWhatsApp(need)}>
                    Konfirmasi &amp; bantu kebutuhan
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
