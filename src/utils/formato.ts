/** "AAAA-MM-DD" -> "DD/MM/AAAA" para mostrar en un campo de texto (vacío si no hay fecha). */
export function aInput(iso?: string | null): string {
  if (!iso) return '';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}
