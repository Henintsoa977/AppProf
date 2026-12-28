import type { SchoolClass, Student } from '../types/database';

export const fullName = (s: Student) => `${s.last_name} ${s.first_name}`.trim();
export const classLabel = (c?: SchoolClass) => (c ? `${c.name} (${c.school_year})` : '-');
export const formatNumber = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
export const formatDate = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('fr-FR');

/** Accepte "12,5" comme "12.5". Renvoie NaN si la saisie n'est pas un nombre. */
export function parseNumber(text: string): number {
  const clean = text.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN;
}
