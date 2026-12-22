import { useEffect } from 'react';
import { router } from 'expo-router';

import { AuthScreen } from '@/components/auth/auth-screen';
import { useSession } from '@/state/session';

/** Connexion en modale avant de confirmer : se ferme dès que l'utilisateur est connecté. */
export default function BookingLoginScreen() {
  const { user } = useSession();

  useEffect(() => {
    if (user && router.canGoBack()) router.back();
  }, [user]);

  return (
    <AuthScreen
      subtitle="Connecte-toi pour confirmer ton rendez-vous. Ta réservation est gardée."
      onClose={() => router.back()}
    />
  );
}
