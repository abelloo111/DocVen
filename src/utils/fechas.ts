export type EstadoVencimiento = 'vencido' | 'urgente' | 'pronto' | 'vigente';

/** Convierte "DD/MM/AAAA" a "AAAA-MM-DD". Devuelve null si la fecha no existe. */
export function aISO(texto: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!m) return null;
  const [, d, mes, a] = m;
  const f = new Date(Number(a), Number(mes) - 1, Number(d));
  const valida =
    f.getFullYear() === Number(a) && f.getMonth() === Number(mes) - 1 && f.getDate() === Number(d);
  return valida ? `${a}-${mes}-${d}` : null;
}

export function aFecha(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function aTexto(iso?: string | null): string {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export function diasHasta(iso: string): number {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return Math.round((aFecha(iso).getTime() - hoy.getTime()) / 86400000);
}

export function estadoDe(iso?: string | null): EstadoVencimiento | null {
  if (!iso) return null;
  const dias = diasHasta(iso);
  if (dias < 0) return 'vencido';
  if (dias <= 30) return 'urgente';
  if (dias <= 90) return 'pronto';
  return 'vigente';
}

export function textoDias(iso: string): string {
  const dias = diasHasta(iso);
  if (dias === 0) return 'Vence hoy';
  if (dias === 1) return 'Vence mañana';
  if (dias > 1) return `Vence en ${dias} días`;
  if (dias === -1) return 'Venció ayer';
  return `Venció hace ${-dias} días`;
}
