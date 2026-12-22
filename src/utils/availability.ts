// Disponibilités calculées à partir des rendez-vous du salon (démonstration + app).
// À remplacer plus tard par un appel à ton API Symfony, par ex. :
// GET /api/availabilities?date=2026-12-22&barber=karim&service=degrade

import { ANY_BARBER_ID, BARBERS, CLOSED_WEEKDAYS } from '@/constants/ciso';
import { fromISODate } from '@/utils/dates';

/** Créneau occupé par un rendez-vous (les rendez-vous annulés ne bloquent rien). */
export type BookedSlot = {
  dateISO: string;
  time: string;
  barberId: string;
  status?: string;
};

export function isDayClosed(date: Date, closedWeekdays: number[] = CLOSED_WEEKDAYS): boolean {
  return closedWeekdays.includes(date.getDay());
}

/** Créneau déjà passé (seulement pour aujourd'hui). */
function isPast(dateISO: string, time: string): boolean {
  const [h, m] = time.split(':').map(Number);
  const slot = fromISODate(dateISO);
  slot.setHours(h, m, 0, 0);
  return slot.getTime() <= Date.now();
}

function isBarberFree(dateISO: string, time: string, barberId: string, booked: BookedSlot[]): boolean {
  return !booked.some(
    (b) =>
      b.status !== 'cancelled' && b.dateISO === dateISO && b.time === time && b.barberId === barberId,
  );
}

/** Premier coiffeur libre à ce créneau (utile quand le client a choisi « Peu importe »). */
export function firstFreeBarberId(
  dateISO: string,
  time: string,
  booked: BookedSlot[] = [],
): string | null {
  return BARBERS.find((b) => isBarberFree(dateISO, time, b.id, booked))?.id ?? null;
}

/**
 * Créneau réservable : pas encore passé, et le coiffeur choisi est libre
 * (avec « Peu importe », il suffit qu'un coiffeur soit libre).
 */
export function isSlotAvailable(
  dateISO: string,
  time: string,
  barberId: string,
  booked: BookedSlot[] = [],
): boolean {
  if (isPast(dateISO, time)) return false;
  if (barberId === ANY_BARBER_ID) return firstFreeBarberId(dateISO, time, booked) !== null;
  return isBarberFree(dateISO, time, barberId, booked);
}
