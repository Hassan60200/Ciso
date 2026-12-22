import { useMemo } from 'react';
import { View, Text, Pressable, Switch, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AdminScreen, Card, IconButton, adminStyles as s } from '@/components/admin/ui';
import { CisoColors as C } from '@/constants/ciso';
import { useSalon } from '@/state/salon';
import { formatEuros } from '@/utils/format';

/** Prestations du salon : prix, durée, visibilité pour les clients. */
export default function ServicesScreen() {
  const { services, appointments, updateService } = useSalon();

  // Nombre de rendez-vous terminés par prestation (toutes périodes)
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of appointments) {
      if (a.status === 'done') map.set(a.serviceId, (map.get(a.serviceId) ?? 0) + 1);
    }
    return map;
  }, [appointments]);

  const activeCount = services.filter((x) => x.active).length;

  return (
    <AdminScreen
      title="Services"
      subtitle={`${activeCount} sur ${services.length} proposés aux clients`}
      action={
        <IconButton icon="add" label="Ajouter une prestation" onPress={() => router.push('/admin/services/new')} />
      }>
      <Card>
        {services.map((service, i) => {
          const detail = [`${service.duration} min`, service.note].filter(Boolean).join(' · ');
          return (
            <View key={service.id} style={[s.row, i < services.length - 1 && s.rowDivider]}>
              <Pressable
                onPress={() => router.push(`/admin/services/${service.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`Modifier ${service.name}`}
                style={({ pressed }) => [styles.main, pressed && s.pressed, !service.active && styles.inactive]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle}>{service.name}</Text>
                  <Text style={s.muted}>{detail}</Text>
                  <Text style={s.muted}>{counts.get(service.id) ?? 0} réalisées</Text>
                </View>
                <Text style={s.cardTitle}>{formatEuros(service.price)}</Text>
                <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
              </Pressable>
              <Switch
                value={service.active}
                onValueChange={(active) => updateService(service.id, { active })}
                accessibilityLabel={`${service.name} proposée aux clients`}
                trackColor={{ true: C.accent, false: C.border }}
                thumbColor={C.surface}
                ios_backgroundColor={C.border}
              />
            </View>
          );
        })}
      </Card>
      <Text style={s.muted}>
        Une prestation désactivée n’est plus proposée à la réservation. Les rendez-vous déjà pris sont gardés.
      </Text>
    </AdminScreen>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  inactive: { opacity: 0.45 },
});
