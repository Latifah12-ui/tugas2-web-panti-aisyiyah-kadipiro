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
  const channelsState = useFetch("/cara-donasi/");
  const needs = getItems(needsState);
  const channels = getItems(channelsState);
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

      {channelsState.loading && <section className="donation-transfer donation-transfer-loading" aria-live="polite">
        <span className="donation-loading-mark" aria-hidden="true"><i className="bi bi-bank" /></span>
        <div><span className="needs-eyebrow">Salurkan dukungan</span><h2>Rekening resmi panti</h2><p>Informasi penyaluran sedang dimuat.</p></div>
      </section>}
      {channelsState.error && <section className="donation-transfer donation-transfer-error" role="status">
        <span className="donation-loading-mark" aria-hidden="true"><i className="bi bi-info-circle" /></span>
        <div><span className="needs-eyebrow">Salurkan dukungan</span><h2>Rekening resmi panti</h2><p>Informasi rekening belum dapat dimuat. Silakan hubungi pengurus untuk memastikan cara berdonasi.</p></div>
      </section>}
      {channels.length > 0 && <section className="donation-transfer" aria-labelledby="donation-transfer-title">
        <div className="donation-transfer-heading">
          <span className="needs-eyebrow">Salurkan dukungan</span>
          <h2 id="donation-transfer-title">Rekening resmi panti</h2>
          <p>Periksa nama penerima sebelum menyelesaikan transfer.</p>
        </div>
        <div className="donation-transfer-grid">
          {channels.map((channel) => <article className="donation-transfer-card" key={channel.id}>
            <span className="donation-bank-name">{channel.nama_bank}</span>
            <h3>{channel.nama}</h3>
            <p className="donation-account-number">{channel.nomor_rekening}</p>
            <p className="donation-account-owner">Atas nama<br /><strong>{channel.atas_nama}</strong></p>
            {channel.instruksi && <p className="donation-account-note">{channel.instruksi}</p>}
          </article>)}
        </div>
      </section>}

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
