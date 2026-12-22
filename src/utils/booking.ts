// Lecture et validation des paramètres de réservation (fonctions pures)

import {
  AFTERNOON_SLOTS,
  ANY_BARBER_ID,
  BARBERS,
  MORNING_SLOTS,
  type Barber,
  type Service,
} from '@/constants/ciso';
import { fromISODate, toISODate } from '@/utils/dates';

/** Paramètres bruts reçus par l'écran (tels que passés par le routeur). */
export type BookingParams = {
  serviceId?: string | string[];
  barberId?: string | string[];
  date?: string | string[];
  time?: string | string[];
};

/** Réservation validée, prête à être affichée ou envoyée. */
export type BookingDraft = {
  service: Service;
  barber: Barber | null; // null = « Peu importe »
  dateISO: string;
  date: Date;
  time: string;
};

export type BookingResolution =
  | { ok: true; booking: BookingDraft }
  | { ok: false; reason: string };

const single = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

export function resolveBooking(params: BookingParams, services: Service[]): BookingResolution {
  const serviceId = single(params.serviceId);
  const barberId = single(params.barberId) ?? ANY_BARBER_ID;
  const dateISO = single(params.date);
  const time = single(params.time);

  const service = services.find((s) => s.id === serviceId);
  if (!service) return { ok: false, reason: 'La prestation choisie est introuvable.' };

  const barber = barberId === ANY_BARBER_ID ? null : BARBERS.find((b) => b.id === barberId);
  if (barber === undefined) return { ok: false, reason: 'Le coiffeur choisi est introuvable.' };

  // Date au format AAAA-MM-JJ et réellement existante (pas de 31 février)
  if (!dateISO || !/^\d{4}-\d{2}-\d{2}$/.test(dateISO) || toISODate(fromISODate(dateISO)) !== dateISO) {
    return { ok: false, reason: 'La date du rendez-vous est invalide.' };
  }

  if (!time || ![...MORNING_SLOTS, ...AFTERNOON_SLOTS].includes(time)) {
    return { ok: false, reason: "L'heure du rendez-vous est invalide." };
  }

  return { ok: true, booking: { service, barber, dateISO, date: fromISODate(dateISO), time } };
}
