// État du salon partagé par l'app client et l'espace admin :
// prestations, infos et réglages du salon, clients et rendez-vous.
// Gardé EN MÉMOIRE (perdu au redémarrage) : à brancher plus tard sur l'API Symfony.

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { BOOKING_DAYS_AHEAD, CLOSED_WEEKDAYS, SALON, SERVICES, type Service } from '@/constants/ciso';
import {
  DEMO_CLIENTS,
  generateDemoAppointments,
  type Appointment,
  type AppointmentStatus,
  type Client,
} from '@/data/salon-demo';
import { useSession } from '@/state/session';

export type SalonService = Service & { active: boolean };

export type SalonInfo = { name: string; address: string; phone: string };

export type SalonSettings = {
  /** Jours de la semaine ouverts (0 = dimanche … 6 = samedi). */
  openDays: boolean[];
  /** Nombre de jours proposés à la réservation. */
  daysAhead: number;
  /** Un client peut annuler jusqu'à X heures avant son rendez-vous. */
  cancelDelayHours: number;
};

type SalonValue = {
  info: SalonInfo;
  updateInfo: (patch: Partial<SalonInfo>) => void;

  settings: SalonSettings;
  updateSettings: (patch: Partial<SalonSettings>) => void;
  closedWeekdays: number[];

  services: SalonService[]; // toutes, y compris désactivées
  activeServices: SalonService[]; // celles proposées aux clients
  updateService: (id: string, patch: Partial<Omit<SalonService, 'id'>>) => void;
  addService: (service: Omit<SalonService, 'id'>) => SalonService;

  clients: Client[];
  /** Rendez-vous de démonstration + réservations faites dans l'app. */
  appointments: Appointment[];
  setAppointmentStatus: (id: string, status: AppointmentStatus) => void;
};

const SalonContext = createContext<SalonValue | null>(null);

/** Identifiant client d'un compte de l'app (dérivé de son e-mail). */
export const appClientId = (email: string) => `app:${email.toLowerCase()}`;

export function SalonProvider({ children }: { children: ReactNode }) {
  const session = useSession();

  const [info, setInfo] = useState<SalonInfo>({
    name: SALON.name,
    address: SALON.address,
    phone: '',
  });
  const [settings, setSettings] = useState<SalonSettings>({
    openDays: [0, 1, 2, 3, 4, 5, 6].map((d) => !CLOSED_WEEKDAYS.includes(d)),
    daysAhead: BOOKING_DAYS_AHEAD,
    cancelDelayHours: 24,
  });
  const [services, setServices] = useState<SalonService[]>(() =>
    SERVICES.map((s) => ({ ...s, active: true })),
  );
  const [demoAppointments] = useState(() => generateDemoAppointments(new Date()));
  // Statuts modifiés par l'admin (terminé, absent, annulé…)
  const [statusOverrides, setStatusOverrides] = useState<Record<string, AppointmentStatus>>({});

  const updateInfo = useCallback((patch: Partial<SalonInfo>) => setInfo((i) => ({ ...i, ...patch })), []);
  const updateSettings = useCallback(
    (patch: Partial<SalonSettings>) => setSettings((s) => ({ ...s, ...patch })),
    [],
  );

  const updateService = useCallback((id: string, patch: Partial<Omit<SalonService, 'id'>>) => {
    setServices((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const addService = useCallback((service: Omit<SalonService, 'id'>) => {
    const created: SalonService = { ...service, id: `service-${Date.now().toString(36)}` };
    setServices((list) => [...list, created]);
    return created;
  }, []);

  const { bookings, cancelBooking, user } = session;

  const appointments = useMemo<Appointment[]>(() => {
    const fromApp: Appointment[] = bookings.map((b) => ({
      id: b.id,
      clientId: appClientId(b.userEmail),
      serviceId: b.serviceId,
      barberId: b.barberId,
      dateISO: b.dateISO,
      time: b.time,
      price: b.price,
      status: b.status === 'cancelled' ? 'cancelled' : 'confirmed',
      source: 'app',
    }));
    return [...demoAppointments, ...fromApp].map((a) =>
      // Une annulation faite par le client l'emporte sur un statut posé par l'admin
      statusOverrides[a.id] && a.status !== 'cancelled' ? { ...a, status: statusOverrides[a.id] } : a,
    );
  }, [demoAppointments, bookings, statusOverrides]);

  const setAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      setStatusOverrides((o) => ({ ...o, [id]: status }));
      // Une réservation faite dans l'app annulée par le salon est aussi annulée côté client
      if (status === 'cancelled' && bookings.some((b) => b.id === id)) cancelBooking(id);
    },
    [bookings, cancelBooking],
  );

  // Clients : ceux de démonstration + les comptes de l'app qui ont réservé
  const clients = useMemo<Client[]>(() => {
    const emails = new Set(bookings.map((b) => b.userEmail.toLowerCase()));
    const fromApp: Client[] = [...emails].map((email) => {
      const isCurrent = user?.email.toLowerCase() === email;
      const local = email.split('@')[0];
      return {
        id: appClientId(email),
        firstName: isCurrent && user ? user.firstName : local.charAt(0).toUpperCase() + local.slice(1),
        lastName: '',
        email,
        phone: isCurrent && user ? user.phone : '',
      };
    });
    return [...DEMO_CLIENTS, ...fromApp];
  }, [bookings, user]);

  const closedWeekdays = useMemo(
    () => settings.openDays.flatMap((open, day) => (open ? [] : [day])),
    [settings.openDays],
  );
  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);

  const value = useMemo<SalonValue>(
    () => ({
      info,
      updateInfo,
      settings,
      updateSettings,
      closedWeekdays,
      services,
      activeServices,
      updateService,
      addService,
      clients,
      appointments,
      setAppointmentStatus,
    }),
    [
      info,
      updateInfo,
      settings,
      updateSettings,
      closedWeekdays,
      services,
      activeServices,
      updateService,
      addService,
      clients,
      appointments,
      setAppointmentStatus,
    ],
  );

  return <SalonContext.Provider value={value}>{children}</SalonContext.Provider>;
}

export function useSalon(): SalonValue {
  const value = useContext(SalonContext);
  if (!value) throw new Error('useSalon doit être utilisé dans <SalonProvider>.');
  return value;
}
