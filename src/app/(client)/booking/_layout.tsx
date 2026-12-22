import { Stack } from 'expo-router';

import { CisoColors as C } from '@/constants/ciso';

// L'étape 1 reste toujours sous les étapes 2 et 3, même si on arrive directement à l'étape 2
export const unstable_settings = {
  initialRouteName: 'index',
};

/** Pile du parcours de réservation : prestation → créneau → confirmation. */
export default function BookingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: C.background },
      }}>
      {/* Connexion demandée avant de confirmer : s'ouvre par-dessus la réservation */}
      <Stack.Screen name="login" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
