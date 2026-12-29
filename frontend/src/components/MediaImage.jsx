function localCopyFor(source) {
  if (!source || typeof window === "undefined") return null;

  try {
    const url = new URL(source, window.location.origin);
    if (url.hostname !== "media.aisyiyah2kadipiro.my.id") return null;

    const match = decodeURIComponent(url.pathname).match(/^\/(berita|layanan|pengurus|profil|donasi)\/(.+)$/);
    if (!match) return null;

    const filename = match[2].replace(/_([a-z0-9]{6,})(?=\.[a-z0-9]+$)/i, "");
    return `/uploads/${match[1]}/${filename}`;
  } catch {
    return null;
  }
}

export default function MediaImage({ src, ...props }) {
  return <img {...props} src={localCopyFor(src) || src} />;
}
