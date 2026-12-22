import { Tabs, TabList, TabTrigger, TabSlot } from 'expo-router/ui';

import { CustomTabList, TabButton } from '@/components/app-tabs.web';

/** Onglets de l'espace salon, version web. */
export default function AdminTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/admin" asChild>
            <TabButton>Tableau de bord</TabButton>
          </TabTrigger>
          <TabTrigger name="appointments" href="/admin/appointments" asChild>
            <TabButton>RDV</TabButton>
          </TabTrigger>
          <TabTrigger name="clients" href="/admin/clients" asChild>
            <TabButton>Clients</TabButton>
          </TabTrigger>
          <TabTrigger name="services" href="/admin/services" asChild>
            <TabButton>Services</TabButton>
          </TabTrigger>
          <TabTrigger name="settings" href="/admin/settings" asChild>
            <TabButton>Réglages</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}
