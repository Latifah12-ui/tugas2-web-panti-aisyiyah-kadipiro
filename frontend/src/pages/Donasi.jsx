import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useFetch, useTitle } from "../hooks.js";

const PRESET_AMOUNTS = [20000, 50000, 100000, 250000, 500000];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const DEFAULT_ALLOCATIONS = [
  { nama: "Pendidikan dan Perlengkapan", icon: "book" },
  { nama: "Makanan Bergizi", icon: "food" },
  { nama: "Layanan Kesehatan", icon: "health" },
  { nama: "Pemeliharaan Fasilitas", icon: "facility" },
];

const ICONS = {
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
      <path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8" />
    </>
  ),
  food: (
    <>
      <path d="M4 12h16a8 8 0 0 1-16 0zM3 12h18" />
      <path d="M7 8c0-1.1.9-2 2-2M12 8c0-1.1.9-2 2-2M17 8c0-1.1.9-2 2-2" />
    </>
  ),
  health: (
    <>
      <path d="M12 21s-8-4.4-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.6-8 11-8 11z" />
      <path d="M9 12h6M12 9v6" />
    </>
  ),
  facility: (
    <>
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path d="M9 21v-7h6v7M8 10h.01M16 10h.01" />
    </>
  ),
  quote: (
    <>
      <path d="M4 6h7v7H7.5L6 18H3l1-5zM14 6h7v7h-3.5L16 18h-3l1-5z" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4m0 0L7 9m5-5 5 5" />
      <path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
    </>
  ),
};

function Icon({ name, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {ICONS[name]}
    </svg>
  );
}

function getItems(state) {
  const data = state.data;
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

function formatNumber(value) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value);
}

export default function Donasi() {
  const kebutuhanState = useFetch("/kebutuhan-donasi/");
  const caraDonasiState = useFetch("/cara-donasi/");
  const needs = getItems(kebutuhanState);
  const methods = getItems(caraDonasiState);
  const bankOptions = methods.filter((item) => item.nomor_rekening);
  const qrisOptions = methods.filter((item) => item.gambar_qr);
  const allocations = needs.length
    ? needs.slice(0, 4).map((item, index) => ({
        ...item,
        icon: DEFAULT_ALLOCATIONS[index % DEFAULT_ALLOCATIONS.length].icon,
      }))
    : DEFAULT_ALLOCATIONS;

  const [amountInput, setAmountInput] = useState("");
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [person, setPerson] = useState({ nama: "", email: "", no_hp: "", pesan: "" });
  const [paymentMethod, setPaymentMethod] = useState("transfer_bank");
  const [selectedBankId, setSelectedBankId] = useState("");
  const [selectedQrisId, setSelectedQrisId] = useState("");
  const [proof, setProof] = useState(null);
  const [proofPreview, setProofPreview] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [copyMessage, setCopyMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const fileInputRef = useRef(null);

  useTitle(
    "Donasi",
    "Dukung kesejahteraan, pendidikan, dan kebutuhan harian anak-anak Panti Asuhan Yatim Putri Aisyiyah II Kadipiro."
  );

  useEffect(() => {
    if (!bankOptions.some((item) => String(item.id) === selectedBankId)) {
      setSelectedBankId(bankOptions.length ? String(bankOptions[0].id) : "");
    }
  }, [bankOptions, selectedBankId]);

  useEffect(() => {
    if (!qrisOptions.some((item) => String(item.id) === selectedQrisId)) {
      setSelectedQrisId(qrisOptions.length ? String(qrisOptions[0].id) : "");
    }
  }, [qrisOptions, selectedQrisId]);

  useEffect(() => {
    if (!proof) {
      setProofPreview("");
      return undefined;
    }
    const previewUrl = URL.createObjectURL(proof);
    setProofPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [proof]);

  const bankSelected = bankOptions.find((item) => String(item.id) === selectedBankId);
  const qrisSelected = qrisOptions.find((item) => String(item.id) === selectedQrisId);
  const amount = Number(amountInput.replace(/\D/g, "")) || 0;
  const amountLabel = amount ? formatNumber(amount) : "belum ditentukan";
  const destination = paymentMethod === "qris"
    ? qrisSelected?.nama || "QRIS yang dipilih"
    : bankSelected?.nama_bank || bankSelected?.nama || "tujuan yang tersedia";

  function clearFieldError(field) {
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }

  function updatePerson(field, value) {
    setPerson((current) => ({ ...current, [field]: value }));
    clearFieldError(field);
  }

  function updateAmount(value) {
    const digits = value.replace(/\D/g, "").slice(0, 12);
    setAmountInput(digits ? formatNumber(Number(digits)) : "");
    setSelectedPreset(null);
    clearFieldError("nominal");
  }

  function choosePreset(value) {
    setAmountInput(formatNumber(value));
    setSelectedPreset(value);
    clearFieldError("nominal");
  }

  function chooseProof(file) {
    if (!file) return;
    const validType = !file.type || ["image/jpeg", "image/png"].includes(file.type);
    const validExtension = /\.(jpe?g|png)$/i.test(file.name);
    if (!validType || !validExtension) {
      setProof(null);
      setFieldErrors((current) => ({ ...current, bukti: "Unggah bukti dalam format JPG atau PNG." }));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setProof(null);
      setFieldErrors((current) => ({ ...current, bukti: "Ukuran file maksimal 5 MB." }));
      return;
    }
    setProof(file);
    clearFieldError("bukti");
  }

  function handleProofChange(event) {
    chooseProof(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleProofDrop(event) {
    event.preventDefault();
    chooseProof(event.dataTransfer.files?.[0]);
  }

  function removeProof() {
    setProof(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function copyAccount(number) {
    if (!navigator.clipboard?.writeText) {
      setCopyMessage("Fitur salin tidak tersedia di browser ini.");
      return;
    }
    try {
      await navigator.clipboard.writeText(number);
      setCopyMessage("Nomor rekening tersalin.");
    } catch {
      setCopyMessage("Nomor rekening tidak dapat disalin.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (amount < 10000) nextErrors.nominal = "Nominal minimum donasi adalah Rp 10.000.";
    if (!person.nama.trim()) nextErrors.nama = "Nama lengkap wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email.trim())) {
      nextErrors.email = "Masukkan alamat email yang valid.";
    }
    if (!proof) nextErrors.bukti = "Pilih bukti transfer terlebih dahulu.";
    if (paymentMethod === "transfer_bank" && bankOptions.length && !bankSelected) {
      nextErrors.cara_donasi = "Pilih rekening tujuan transfer.";
    }
    if (paymentMethod === "qris" && qrisOptions.length && !qrisSelected) {
      nextErrors.cara_donasi = "Pilih metode QRIS.";
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const formData = new FormData();
    formData.append("nominal", String(amount));
    formData.append("nama", person.nama.trim());
    formData.append("email", person.email.trim());
    formData.append("no_hp", person.no_hp.trim());
    formData.append("metode", paymentMethod);
    if (paymentMethod === "transfer_bank" && bankSelected) {
      formData.append("cara_donasi", String(bankSelected.id));
    }
    if (paymentMethod === "qris" && qrisSelected) {
      formData.append("cara_donasi", String(qrisSelected.id));
    }
    formData.append("bukti", proof);
    formData.append("pesan", person.pesan.trim());

    setIsSubmitting(true);
    setSubmitError("");
    try {
      await api("/konfirmasi-donasi/", { method: "POST", body: formData });
      setIsSubmitted(true);
    } catch {
      setSubmitError("Konfirmasi belum terkirim. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className="donasi-page">
        <section className="donasi-success" aria-labelledby="donasi-success-title">
          <div className="donasi-success-icon" aria-hidden="true">✓</div>
          <h1 id="donasi-success-title">Terima kasih atas kebaikan Anda</h1>
          <p>Konfirmasi donasi Anda telah diterima. Pengurus panti akan memeriksa bukti transfer yang dikirim.</p>
          <Link className="donasi-success-link" to="/">Kembali ke beranda</Link>
        </section>
      </div>
    );
  }

  return (
    <div className="donasi-page">
      <div className="donasi-grid">
        <section className="donasi-intro" aria-labelledby="donasi-title">
          <h1 className="donasi-title" id="donasi-title">
            Berikan Perubahan<br />
            <span>Hari Ini</span>
          </h1>
          <p className="donasi-lead">
            Kontribusi Anda mendukung kesejahteraan, pendidikan, dan kebutuhan harian anak-anak
            Panti Asuhan Yatim Putri Aisyiyah II Kadipiro.
          </p>

          <blockquote className="donasi-quote">
            <Icon className="donasi-quote-icon" name="quote" />
            <p>Infak di jalan Allah diibaratkan seperti benih yang tumbuh berlipat ganda.</p>
            <cite>Ringkasan makna Q.S. Al-Baqarah: 261</cite>
          </blockquote>

          <h2 className="donasi-allocation-title">Ke mana uang Anda disalurkan</h2>
          <div className="donasi-allocation-grid">
            {allocations.map((item, index) => (
              <article className="donasi-allocation" key={item.id || item.nama || index}>
                <Icon className="donasi-allocation-icon" name={item.icon} />
                <div>
                  <h3>{item.nama}</h3>
                  {item.deskripsi && <p>{item.deskripsi}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="donasi-form-card" aria-label="Formulir konfirmasi donasi">
          <form className="donasi-form" noValidate onSubmit={handleSubmit}>
            {submitError && <p className="donasi-error-banner" role="alert">{submitError}</p>}

            <section className="donasi-step" aria-labelledby="donasi-step-1">
              <h2 className="donasi-step-heading" id="donasi-step-1">
                <span className="donasi-step-number">1</span>
                Pilih nominal donasi
              </h2>
              <div className="donasi-presets" aria-label="Nominal donasi pilihan">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    aria-pressed={selectedPreset === preset}
                    className={`donasi-preset${selectedPreset === preset ? " is-active" : ""}`}
                    key={preset}
                    onClick={() => choosePreset(preset)}
                    type="button"
                  >
                    Rp {formatNumber(preset)}
                  </button>
                ))}
              </div>
              <div className="donasi-field">
                <label className="donasi-label" htmlFor="donasi-nominal">Nominal lainnya <span aria-hidden="true">*</span></label>
                <div className="donasi-money-input">
                  <span aria-hidden="true">Rp</span>
                  <input
                    aria-describedby={fieldErrors.nominal ? "donasi-nominal-error" : undefined}
                    aria-invalid={Boolean(fieldErrors.nominal)}
                    autoComplete="off"
                    className="donasi-control"
                    id="donasi-nominal"
                    inputMode="numeric"
                    onChange={(event) => updateAmount(event.target.value)}
                    placeholder="Masukkan nominal"
                    type="text"
                    value={amountInput}
                  />
                </div>
                {fieldErrors.nominal && <p className="donasi-field-error" id="donasi-nominal-error">{fieldErrors.nominal}</p>}
              </div>
            </section>

            <section className="donasi-step" aria-labelledby="donasi-step-2">
              <h2 className="donasi-step-heading" id="donasi-step-2">
                <span className="donasi-step-number">2</span>
                Data diri Anda
              </h2>
              <div className="donasi-fields">
                <div className="donasi-field">
                  <label className="donasi-label" htmlFor="donasi-nama">Nama lengkap <span aria-hidden="true">*</span></label>
                  <input
                    aria-describedby={fieldErrors.nama ? "donasi-nama-error" : undefined}
                    aria-invalid={Boolean(fieldErrors.nama)}
                    autoComplete="name"
                    className="donasi-control"
                    id="donasi-nama"
                    onChange={(event) => updatePerson("nama", event.target.value)}
                    value={person.nama}
                  />
                  {fieldErrors.nama && <p className="donasi-field-error" id="donasi-nama-error">{fieldErrors.nama}</p>}
                </div>
                <div className="donasi-field">
                  <label className="donasi-label" htmlFor="donasi-email">Email <span aria-hidden="true">*</span></label>
                  <input
                    aria-describedby={fieldErrors.email ? "donasi-email-error" : undefined}
                    aria-invalid={Boolean(fieldErrors.email)}
                    autoComplete="email"
                    className="donasi-control"
                    id="donasi-email"
                    onChange={(event) => updatePerson("email", event.target.value)}
                    type="email"
                    value={person.email}
                  />
                  {fieldErrors.email && <p className="donasi-field-error" id="donasi-email-error">{fieldErrors.email}</p>}
                </div>
                <div className="donasi-field">
                  <label className="donasi-label" htmlFor="donasi-no-hp">Nomor HP <span>(opsional)</span></label>
                  <input
                    autoComplete="tel"
                    className="donasi-control"
                    id="donasi-no-hp"
                    onChange={(event) => updatePerson("no_hp", event.target.value)}
                    type="tel"
                    value={person.no_hp}
                  />
                </div>
              </div>
            </section>

            <section className="donasi-step" aria-labelledby="donasi-step-3">
              <h2 className="donasi-step-heading" id="donasi-step-3">
                <span className="donasi-step-number">3</span>
                Metode pembayaran
              </h2>
              <div className="donasi-method-tabs" role="group" aria-label="Pilih metode pembayaran">
                <button
                  aria-pressed={paymentMethod === "transfer_bank"}
                  className={`donasi-method-tab${paymentMethod === "transfer_bank" ? " is-active" : ""}`}
                  onClick={() => {
                    setPaymentMethod("transfer_bank");
                    clearFieldError("cara_donasi");
                  }}
                  type="button"
                >
                  Transfer Bank
                </button>
                <button
                  aria-pressed={paymentMethod === "qris"}
                  className={`donasi-method-tab${paymentMethod === "qris" ? " is-active" : ""}`}
                  onClick={() => {
                    setPaymentMethod("qris");
                    clearFieldError("cara_donasi");
                  }}
                  type="button"
                >
                  QRIS
                </button>
              </div>

              {paymentMethod === "transfer_bank" ? (
                <div className="donasi-payment-content">
                  <p className="donasi-payment-instruction">Pilih bank tujuan transfer</p>
                  {bankOptions.length ? (
                    <div
                      aria-describedby={fieldErrors.cara_donasi ? "donasi-payment-error" : undefined}
                      aria-label="Pilih bank tujuan transfer"
                      className="donasi-bank-list"
                      role="radiogroup"
                    >
                      {bankOptions.map((item) => {
                        const selected = String(item.id) === selectedBankId;
                        const bankName = item.nama_bank || item.nama;
                        return (
                          <article className={`donasi-bank${selected ? " is-selected" : ""}`} key={item.id}>
                            <label className="donasi-bank-select" htmlFor={`donasi-bank-${item.id}`}>
                              <input
                                checked={selected}
                                id={`donasi-bank-${item.id}`}
                                name="donasi-bank"
                                onChange={() => {
                                  setSelectedBankId(String(item.id));
                                  clearFieldError("cara_donasi");
                                  setCopyMessage("");
                                }}
                                type="radio"
                              />
                              {item.logo_bank && <img alt={`Logo ${bankName}`} className="donasi-bank-logo" src={item.logo_bank} />}
                              <span className="donasi-bank-details">
                                <strong>{bankName}</strong>
                                <span className="donasi-account-number">{item.nomor_rekening}</span>
                                {item.atas_nama && <span>Atas nama {item.atas_nama}</span>}
                                {item.instruksi && <span className="donasi-bank-instruction">{item.instruksi}</span>}
                              </span>
                            </label>
                            <button
                              className="donasi-copy-button"
                              onClick={() => copyAccount(item.nomor_rekening)}
                              type="button"
                            >
                              Salin nomor
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="donasi-placeholder">
                      Informasi rekening akan segera tersedia. Hubungi pengurus panti melalui halaman{" "}
                      <Link to="/kontak">Kontak</Link>.
                    </p>
                  )}
                  {copyMessage && <p className="donasi-copy-message" role="status">{copyMessage}</p>}
                </div>
              ) : (
                <div className="donasi-payment-content">
                  <p className="donasi-payment-instruction">Pindai dengan aplikasi mobile banking atau e-wallet</p>
                  {qrisOptions.length ? (
                    <div className="donasi-qris-list" role="radiogroup" aria-label="Pilih kode QRIS">
                      {qrisOptions.map((item) => (
                        <label
                          className={`donasi-qris-card${String(item.id) === selectedQrisId ? " is-selected" : ""}`}
                          htmlFor={`donasi-qris-${item.id}`}
                          key={item.id}
                        >
                          <input
                            checked={String(item.id) === selectedQrisId}
                            id={`donasi-qris-${item.id}`}
                            name="donasi-qris"
                            onChange={() => {
                              setSelectedQrisId(String(item.id));
                              clearFieldError("cara_donasi");
                            }}
                            type="radio"
                          />
                          <img alt={`Kode QRIS ${item.nama}`} src={item.gambar_qr} />
                          <strong>{item.nama}</strong>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="donasi-placeholder">
                      Informasi QRIS akan segera tersedia. Hubungi pengurus panti melalui halaman{" "}
                      <Link to="/kontak">Kontak</Link>.
                    </p>
                  )}
                </div>
              )}
              {fieldErrors.cara_donasi && <p className="donasi-field-error" id="donasi-payment-error">{fieldErrors.cara_donasi}</p>}
            </section>

            <section className="donasi-step" aria-labelledby="donasi-step-4">
              <h2 className="donasi-step-heading" id="donasi-step-4">
                <span className="donasi-step-number">4</span>
                Upload bukti transfer
              </h2>
              <label
                className={`donasi-dropzone${fieldErrors.bukti ? " has-error" : ""}`}
                htmlFor="donasi-bukti"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleProofDrop}
              >
                <input
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  aria-describedby={fieldErrors.bukti ? "donasi-bukti-error" : "donasi-bukti-help"}
                  aria-invalid={Boolean(fieldErrors.bukti)}
                  className="donasi-file-input"
                  id="donasi-bukti"
                  onChange={handleProofChange}
                  ref={fileInputRef}
                  type="file"
                />
                <span className="donasi-dropzone-icon"><Icon name="upload" /></span>
                <span className="donasi-dropzone-title">Pilih file atau tarik ke sini</span>
                <span className="donasi-dropzone-help" id="donasi-bukti-help">JPG atau PNG, maksimal 5 MB</span>
              </label>
              {fieldErrors.bukti && <p className="donasi-field-error" id="donasi-bukti-error">{fieldErrors.bukti}</p>}
              {proof && (
                <div className="donasi-file-preview">
                  <img alt="Pratinjau bukti transfer" src={proofPreview} />
                  <span>{proof.name}</span>
                  <button className="donasi-remove-file" onClick={removeProof} type="button">Hapus</button>
                </div>
              )}
            </section>

            <div className="donasi-field donasi-message-field">
              <label className="donasi-label" htmlFor="donasi-pesan">Pesan / catatan <span>(opsional)</span></label>
              <textarea
                className="donasi-control"
                id="donasi-pesan"
                onChange={(event) => updatePerson("pesan", event.target.value)}
                placeholder="Tuliskan pesan atau doa Anda..."
                rows="3"
                value={person.pesan}
              />
            </div>

            <p className="donasi-alert">
              Pastikan Anda telah mentransfer Rp {amountLabel} ke rekening {destination} sebelum mengirim konfirmasi ini.
            </p>

            <button className="donasi-submit" disabled={isSubmitting} type="submit">
              <Icon name="upload" />
              {isSubmitting ? "Mengirim..." : "Kirim Konfirmasi Donasi"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
