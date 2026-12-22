import { Redirect } from 'expo-router';

import AdminTabs from '@/components/admin/admin-tabs';
import { useSession } from '@/state/session';

/** Espace salon : réservé au gérant. Les autres sont renvoyés vers le profil. */
export default function AdminLayout() {
  const { user } = useSession();
  if (user?.role !== 'admin') return <Redirect href="/profile" />;
  return <AdminTabs />;
}
