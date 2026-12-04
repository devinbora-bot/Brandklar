/** Anzeigehilfen — Dateinamen ohne Mojibake */

export function displayFileName(name: string): string {
  return name
    .replace(/BA[\u0303\u0342]?¼/gi, 'Bü')
    .replace(/BÃ¼/gi, 'Bü')
    .replace(/Ã¼/g, 'ü')
    .replace(/Ã¤/g, 'ä')
    .replace(/Ã¶/g, 'ö')
    .replace(/ÃŸ/g, 'ß')
    .replace(/â€”/g, '—')
    .replace(/â€“/g, '–')
}
