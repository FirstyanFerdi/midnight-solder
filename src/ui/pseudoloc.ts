/**
 * Utilitas uji ketahanan UI dengan memperpanjang teks hingga +40% (pseudolokalisasi)
 * untuk mendeteksi potensi teks terpotong atau meluber di resolusi sempit.
 */
export function pseudolocalizeText(input: string, growthRatio = 0.4): string {
  const trimmed = input.trim();
  if (!trimmed) return input;
  const extraCount = Math.max(2, Math.ceil(trimmed.length * growthRatio));
  const filler = '~ '.repeat(Math.ceil(extraCount / 2)).slice(0, extraCount).trimEnd();
  return `[${trimmed} ${filler}]`;
}
