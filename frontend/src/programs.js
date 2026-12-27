const placeholderText = /sesuaikan dengan program riil|placeholder/i;
const unavailableText = /^(belum tersedia|belum diisi|n\/a|-)$/i;

export function isRealProgram(program) {
  if (!program || typeof program.nama !== "string" || !program.nama.trim()) return false;

  const name = program.nama.trim();
  const summary = typeof program.ringkasan === "string" ? program.ringkasan.trim() : "";
  const description = typeof program.deskripsi === "string" ? program.deskripsi.trim() : "";

  return !placeholderText.test(name)
    && !unavailableText.test(summary)
    && !unavailableText.test(description);
}
