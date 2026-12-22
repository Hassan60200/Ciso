import { useCallback, useState } from 'react';

import type { User } from '@/state/session';
import type { LoginValues, SignupValues } from '@/utils/auth';

/*
 * Authentification SIMULÉE en local : aucun appel réseau.
 * À remplacer plus tard par les appels à l'API Symfony (mêmes signatures).
 */

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Compte de démonstration du gérant : ouvre l'espace salon. */
export const DEMO_ADMIN_EMAIL = 'admin@ciso.fr';

/** Renvoie l'utilisateur connecté. Simulation : le prénom est déduit de l'e-mail. */
export async function signIn(values: LoginValues): Promise<User> {
  await wait(600);
  const email = values.email.trim();
  const name = email.split('@')[0].split(/[._-]/)[0] ?? '';
  return {
    firstName: name.charAt(0).toUpperCase() + name.slice(1),
    email,
    phone: '',
    role: email.toLowerCase() === DEMO_ADMIN_EMAIL ? 'admin' : 'client',
  };
}

/** Crée le compte et renvoie l'utilisateur connecté. */
export async function signUp(values: SignupValues): Promise<User> {
  await wait(800);
  return {
    firstName: values.firstName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    role: 'client',
  };
}

/**
 * Pas encore configurée : il faut des identifiants OAuth Google (Google Cloud Console)
 * et une bibliothèque de connexion Google, puis envoyer le jeton reçu à l'API Symfony.
 */
export async function signInWithGoogle(): Promise<void> {
  await wait(300);
  throw new Error("La connexion avec Google n'est pas encore configurée.");
}

export type AuthStatus = 'idle' | 'pending' | 'success' | 'error';

/** Gère l'état d'une action d'authentification : en cours, succès ou erreur. */
export function useAuthAction() {
  const [status, setStatus] = useState<AuthStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (action: () => Promise<void>) => {
    setStatus('pending');
    setError(null);
    try {
      await action();
      setStatus('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Une erreur est survenue. Réessaie.');
      setStatus('error');
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setError(null);
  }, []);

  return { status, error, run, reset };
}
