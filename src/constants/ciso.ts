// Couleurs et données de l'app CISO (reprises de la maquette)

export const CisoColors = {
  background: '#F6F4F0',
  surface: '#FFFFFF',
  text: '#16150F',
  textMuted: '#5F5B53',
  border: '#E2DDD3',
  radioIdle: '#C9C3B8',
  accent: '#B5531C',
  accentSoft: '#F7E6DA',
  onAccent: '#FFFFFF',
  // États (toujours accompagnés d'une icône et d'un libellé)
  success: '#2F7D4F',
  successSoft: '#E3F1E8',
  danger: '#B42318',
  dangerSoft: '#FBE7E5',
};

export type Service = {
  id: string;
  name: string;
  duration: number; // en minutes
  price: number; // en euros
  note?: string;
};

// Données d'exemple : plus tard, elles viendront de ton API Symfony
export const SERVICES: Service[] = [
  { id: 'coupe-homme', name: 'Coupe homme', duration: 30, price: 20 },
  { id: 'degrade', name: 'Dégradé', duration: 40, price: 25, note: 'Le plus demandé' },
  { id: 'barbe', name: 'Barbe', duration: 20, price: 15 },
  { id: 'coupe-barbe', name: 'Coupe + barbe', duration: 50, price: 32 },
  { id: 'coupe-enfant', name: 'Coupe enfant', duration: 25, price: 15, note: 'Moins de 12 ans' },
];

export const SALON = {
  name: 'Salon CISO',
  address: '[ADRESSE DU SALON]',
};

export type Barber = { id: string; name: string };

export const ANY_BARBER_ID = 'any';

export const BARBERS: Barber[] = [
  { id: 'karim', name: 'Karim' },
  { id: 'sofiane', name: 'Sofiane' },
  { id: 'yanis', name: 'Yanis' },
];

export const MORNING_SLOTS = ['9:00', '9:30', '10:00', '10:30', '11:00', '11:30'];
export const AFTERNOON_SLOTS = ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];
export const ALL_SLOTS = [...MORNING_SLOTS, ...AFTERNOON_SLOTS];

// Jours de fermeture (0 = dimanche, 1 = lundi, …)
export const CLOSED_WEEKDAYS = [0];

// Nombre de jours proposés à partir d'aujourd'hui
export const BOOKING_DAYS_AHEAD = 14;