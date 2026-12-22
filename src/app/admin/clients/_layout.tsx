import { Stack } from 'expo-router';

import { CisoColors as C } from '@/constants/ciso';

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: C.background },
      }}
    />
  );
}
