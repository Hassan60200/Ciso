// Données de DÉMONSTRATION pour l'espace salon (clients et rendez-vous fictifs).
// Générées de façon déterministe autour de la date du jour. À remplacer par l'API Symfony.

import { ALL_SLOTS, BARBERS, CLOSED_WEEKDAYS, SERVICES } from '@/constants/ciso';
import { toISODate } from '@/utils/dates';

export type AppointmentStatus = 'confirmed' | 'done' | 'no_show' | 'cancelled';

export type Appointment = {
  id: string;
  clientId: string;
  serviceId: string;
  barberId: string;
  dateISO: string;
  time: string;
  price: number; // prix au moment de la réservation
  status: AppointmentStatus;
  source: 'demo' | 'app'; // 'app' = réservé depuis l'app par un client
};

export type Client = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

const FIRST_NAMES = [
  'Adam', 'Bilal', 'Camille', 'Dylan', 'Elias', 'Farid', 'Gabriel', 'Hugo', 'Ilyes', 'Jules',
  'Karim', 'Lucas', 'Mehdi', 'Nathan', 'Omar', 'Paul', 'Rayan', 'Samir', 'Théo', 'Ugo',
  'Victor', 'Walid', 'Yassine', 'Zakaria', 'Anis', 'Bastien', 'Chris', 'Driss',
];
const LAST_NAMES = [
  'Martin', 'Benali', 'Durand', 'Haddad', 'Lefèvre', 'Moreau', 'Amrani', 'Garcia', 'Roux',
  'Fontaine', 'Chevalier', 'Mercier', 'Bouzid', 'Lambert',
];

/** Générateur pseudo-aléatoire à graine fixe : les mêmes données à chaque lancement. */
function seeded(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const ascii = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const DEMO_CLIENTS: Client[] = FIRST_NAMES.map((firstName, i) => {
  const lastName = LAST_NAMES[(i * 5) % LAST_NAMES.length];
  return {
    id: `demo-${i + 1}`,
    firstName,
    lastName,
    email: `${ascii(firstName)}.${ascii(lastName)}@exemple.fr`,
    phone: `06 ${String(10 + ((i * 37) % 89)).padStart(2, '0')} ${String((i * 53) % 100).padStart(2, '0')} ${String((i * 71) % 100).padStart(2, '0')} ${String((i * 13) % 100).padStart(2, '0')}`,
  };
});

// Prestations les plus demandées plus souvent
const SERVICE_WEIGHTS: Record<string, number> = {
  'coupe-homme': 4,
  degrade: 5,
  barbe: 2,
  'coupe-barbe': 3,
  'coupe-enfant': 1,
};

/** Rendez-vous fictifs : les 30 derniers jours (terminés) et les 14 prochains (à venir). */
export function generateDemoAppointments(now: Date): Appointment[] {
  const rand = seeded(20261222);
  const weighted = SERVICES.flatMap((s) => Array(SERVICE_WEIGHTS[s.id] ?? 1).fill(s));
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const list: Appointment[] = [];

  for (let offset = -30; offset <= 14; offset++) {
    const day = new Date(today);
    day.setDate(today.getDate() + offset);
    if (CLOSED_WEEKDAYS.includes(day.getDay())) continue;
    const dateISO = toISODate(day);
    // Plus on s'éloigne dans le futur, moins l'agenda est rempli
    const fill = offset < 0 ? 0.6 : Math.max(0.15, 0.55 - offset * 0.03);

    for (const barber of BARBERS) {
      for (const time of ALL_SLOTS) {
        if (rand() > fill) continue;
        const service = weighted[Math.floor(rand() * weighted.length)];
        const client = DEMO_CLIENTS[Math.floor(rand() * DEMO_CLIENTS.length)];
        const [h, m] = time.split(':').map(Number);
        const at = new Date(day);
        at.setHours(h, m, 0, 0);
        const past = at.getTime() < now.getTime();
        const roll = rand();
        const status: AppointmentStatus = past
          ? roll < 0.06 ? 'no_show' : roll < 0.13 ? 'cancelled' : 'done'
          : roll < 0.08 ? 'cancelled' : 'confirmed';

        list.push({
          id: `demo-${dateISO}-${barber.id}-${time}`,
          clientId: client.id,
          serviceId: service.id,
          barberId: barber.id,
          dateISO,
          time,
          price: service.price,
          status,
          source: 'demo',
        });
      }
    }
  }
  return list;
}
