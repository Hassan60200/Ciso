// Petits utilitaires de dates en français, sans dépendance externe

const DAYS_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const DAYS_LONG = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];
const MONTHS_SHORT = [
  'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Les `count` prochains jours, en commençant par aujourd'hui (à minuit). */
export function getNextDays(count: number): Date[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
}

/** Date locale → "2026-12-22" (évite les décalages de fuseau de toISOString). */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "2026-12-22" → Date locale à minuit. */
export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const dayShort = (d: Date) => DAYS_SHORT[d.getDay()];

/** "Mar. 22 déc." */
export const formatShortDate = (d: Date) =>
  `${DAYS_SHORT[d.getDay()]}. ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;

/** "mardi 22 décembre" */
export const formatLongDate = (d: Date) =>
  `${DAYS_LONG[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;

/** "Décembre 2026" */
export const formatMonthYear = (d: Date) => {
  const month = MONTHS[d.getMonth()];
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${d.getFullYear()}`;
};

/** "14:30" + 40 min → "15:10" */
export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}
