import { Stack } from 'expo-router';

import { CisoColors as C } from '@/constants/ciso';

export const unstable_settings = {
  initialRouteName: 'index',
};

/** Pile de l'onglet Profil : profil → modifier mes infos. */
export default function ProfileLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: C.background },
      }}
    />
  );
}
