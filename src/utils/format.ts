// Formatage des nombres en français, sans dépendre d'Intl

const NNBSP = ' '; // espace fine insécable, séparateur de milliers en français

/** 1234 → "1 234" */
export function formatNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NNBSP);
}

/** 1234 → "1 234 €" */
export const formatEuros = (n: number) => `${formatNumber(n)}${NNBSP}€`;

/** 0.734 → "73 %" */
export const formatPercent = (ratio: number) => `${Math.round(ratio * 100)}${NNBSP}%`;

/** "Jean" + "Martin" → "JM" */
export const initials = (first: string, last = '') =>
  `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || '?';
