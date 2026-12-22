// État partagé de l'app : utilisateur connecté, réservations et paramètres.
// Gardé EN MÉMOIRE seulement (perdu au redémarrage) : à brancher plus tard sur l'API Symfony
// et sur un stockage local (expo-secure-store pour le jeton de connexion).

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type User = {
  firstName: string;
  email: string;
  phone: string;
  /** 'admin' = gérant du salon, accès à l'espace salon. */
  role: 'client' | 'admin';
};

export type Booking = {
  id: string;
  userEmail: string; // compte qui a réservé
  serviceId: string;
  barberId: string; // toujours un vrai coiffeur (attribué si « Peu importe »)
  dateISO: string;
  time: string;
  price: number; // prix au moment de la réservation
  status: 'confirmed' | 'cancelled';
};

export type Settings = {
  notifications: boolean;
  reminder: boolean; // rappel la veille du rendez-vous
  offers: boolean; // offres et nouveautés du salon
};

const DEFAULT_SETTINGS: Settings = { notifications: true, reminder: true, offers: false };

type SessionValue = {
  user: User | null;
  signIn: (user: User) => void;
  signOut: () => void;
  updateUser: (patch: Partial<User>) => void;

  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'status'>) => Booking;
  cancelBooking: (id: string) => void;

  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const signIn = useCallback((next: User) => setUser(next), []);
  const signOut = useCallback(() => {
    setUser(null);
    setSettings(DEFAULT_SETTINGS);
  }, []);
  const updateUser = useCallback(
    (patch: Partial<User>) => {
      if (!user) return;
      // Si l'e-mail change, les réservations suivent le compte
      const newEmail = patch.email;
      if (newEmail && newEmail !== user.email) {
        const oldEmail = user.email;
        setBookings((list) =>
          list.map((b) => (b.userEmail === oldEmail ? { ...b, userEmail: newEmail } : b)),
        );
      }
      setUser({ ...user, ...patch });
    },
    [user],
  );

  const addBooking = useCallback((draft: Omit<Booking, 'id' | 'status'>) => {
    const booking: Booking = {
      ...draft,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      status: 'confirmed',
    };
    setBookings((list) => [...list, booking]);
    return booking;
  }, []);

  const cancelBooking = useCallback((id: string) => {
    setBookings((list) => list.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })),
    [],
  );

  const value = useMemo(
    () => ({
      user,
      signIn,
      signOut,
      updateUser,
      bookings,
      addBooking,
      cancelBooking,
      settings,
      updateSettings,
    }),
    [user, signIn, signOut, updateUser, bookings, addBooking, cancelBooking, settings, updateSettings],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession doit être utilisé dans <SessionProvider>.');
  return value;
}
