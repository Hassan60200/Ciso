// Calculs du tableau de bord (fonctions pures)

import { ALL_SLOTS, BARBERS } from '@/constants/ciso';
import type { Appointment } from '@/data/salon-demo';
import { formatLongDate, fromISODate, toISODate } from '@/utils/dates';

const DAYS_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

/** Date et heure d'un rendez-vous en millisecondes. */
export function appointmentTime(a: Pick<Appointment, 'dateISO' | 'time'>): number {
  const [h, m] = a.time.split(':').map(Number);
  const d = fromISODate(a.dateISO);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

function addDays(base: Date, n: number): Date {
  const d = new Date(base);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}

const sum = (list: Appointment[]) => list.reduce((total, a) => total + a.price, 0);

/** Chiffre d'affaires encaissé (rendez-vous terminés) sur une liste de jours. */
function revenueOn(appointments: Appointment[], days: Set<string>) {
  return sum(appointments.filter((a) => a.status === 'done' && days.has(a.dateISO)));
}

export function dashboardStats(appointments: Appointment[], now: Date, closedWeekdays: number[]) {
  const todayISO = toISODate(now);
  const nowMs = now.getTime();

  const today = appointments.filter((a) => a.dateISO === todayISO && a.status !== 'cancelled');
  const todayDone = today.filter((a) => a.status === 'done');
  const todayUpcoming = today
    .filter((a) => a.status === 'confirmed' && appointmentTime(a) > nowMs)
    .sort((a, b) => appointmentTime(a) - appointmentTime(b));

  // 7 derniers jours (aujourd'hui compris) et les 7 d'avant, pour comparer
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6));
  const prev7 = new Set(Array.from({ length: 7 }, (_, i) => toISODate(addDays(now, i - 13))));
  const revenue7 = revenueOn(appointments, new Set(last7.map(toISODate)));
  const revenuePrev7 = revenueOn(appointments, prev7);
  const trend = revenuePrev7 > 0 ? (revenue7 - revenuePrev7) / revenuePrev7 : null;

  const chart = last7.map((d) => {
    const iso = toISODate(d);
    return {
      key: iso,
      label: DAYS_SHORT[d.getDay()],
      fullLabel: formatLongDate(d),
      value: revenueOn(appointments, new Set([iso])),
      isToday: iso === todayISO,
    };
  });

  // Remplissage des 7 prochains jours ouverts (créneaux réservés / créneaux proposés)
  const next7 = Array.from({ length: 7 }, (_, i) => addDays(now, i + 1)).filter(
    (d) => !closedWeekdays.includes(d.getDay()),
  );
  const next7ISO = new Set(next7.map(toISODate));
  const capacity = next7.length * BARBERS.length * ALL_SLOTS.length;
  const booked = appointments.filter((a) => next7ISO.has(a.dateISO) && a.status !== 'cancelled').length;
  const fillRate = capacity > 0 ? booked / capacity : 0;

  // Prestations les plus faites sur 30 jours
  const since30 = toISODate(addDays(now, -29));
  const counts = new Map<string, number>();
  for (const a of appointments) {
    if (a.status === 'done' && a.dateISO >= since30 && a.dateISO <= todayISO) {
      counts.set(a.serviceId, (counts.get(a.serviceId) ?? 0) + 1);
    }
  }
  const topServices = [...counts.entries()]
    .map(([serviceId, count]) => ({ serviceId, count }))
    .sort((a, b) => b.count - a.count);

  // Taux d'absence sur 30 jours
  const past30 = appointments.filter(
    (a) => a.dateISO >= since30 && appointmentTime(a) <= nowMs && a.status !== 'cancelled',
  );
  const noShowRate = past30.length
    ? past30.filter((a) => a.status === 'no_show').length / past30.length
    : 0;

  return {
    todayCount: today.length,
    todayRemaining: todayUpcoming.length,
    todayRevenue: sum(todayDone),
    todayExpected: sum(todayUpcoming),
    todayUpcoming,
    revenue7,
    trend,
    chart,
    fillRate,
    bookedNext7: booked,
    topServices,
    noShowRate,
  };
}

/** Statistiques d'un client à partir de ses rendez-vous. */
export function clientStats(appointments: Appointment[], clientId: string, nowMs: number) {
  const mine = appointments
    .filter((a) => a.clientId === clientId)
    .sort((a, b) => appointmentTime(b) - appointmentTime(a));
  const done = mine.filter((a) => a.status === 'done');
  const counts = new Map<string, number>();
  for (const a of done) counts.set(a.serviceId, (counts.get(a.serviceId) ?? 0) + 1);
  const favorite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return {
    all: mine,
    upcoming: mine
      .filter((a) => a.status === 'confirmed' && appointmentTime(a) > nowMs)
      .sort((a, b) => appointmentTime(a) - appointmentTime(b)),
    visits: done.length,
    spent: sum(done),
    noShows: mine.filter((a) => a.status === 'no_show').length,
    lastVisit: done[0] ?? null,
    favoriteServiceId: favorite,
  };
}
