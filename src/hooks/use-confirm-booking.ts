import { useCallback, useState } from 'react';

import { ANY_BARBER_ID } from '@/constants/ciso';
import { useSalon } from '@/state/salon';
import { useSession } from '@/state/session';
import { firstFreeBarberId, isSlotAvailable } from '@/utils/availability';
import type { BookingDraft } from '@/utils/booking';

/**
 * Confirmation SIMULÉE en local : aucun appel réseau.
 * À remplacer plus tard par l'appel à l'API Symfony (même signature).
 */
export async function confirmBooking(_booking: BookingDraft): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600));
}

export type ConfirmStatus = 'idle' | 'pending' | 'success' | 'error';

/** Gère l'envoi : vérifie que le créneau est toujours libre, confirme, puis enregistre la réservation. */
export function useConfirmBooking() {
  const { user, addBooking } = useSession();
  const { appointments } = useSalon();
  const [status, setStatus] = useState<ConfirmStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const confirm = useCallback(
    async (booking: BookingDraft) => {
      if (!user) {
        setError('Connecte-toi pour confirmer ton rendez-vous.');
        setStatus('error');
        return;
      }

      const requested = booking.barber?.id ?? ANY_BARBER_ID;
      if (!isSlotAvailable(booking.dateISO, booking.time, requested, appointments)) {
        setError("Ce créneau n'est plus disponible. Reviens en arrière pour en choisir un autre.");
        setStatus('error');
        return;
      }

      setStatus('pending');
      setError(null);
      try {
        await confirmBooking(booking);
        // « Peu importe » : on attribue le premier coiffeur libre
        const barberId = booking.barber?.id ?? firstFreeBarberId(booking.dateISO, booking.time, appointments);
        addBooking({
          userEmail: user.email,
          serviceId: booking.service.id,
          barberId: barberId ?? ANY_BARBER_ID,
          dateISO: booking.dateISO,
          time: booking.time,
          price: booking.service.price,
        });
        setStatus('success');
      } catch {
        setError('La confirmation a échoué. Réessaie dans un instant.');
        setStatus('error');
      }
    },
    [user, appointments, addBooking],
  );

  return { status, error, confirm };
}
