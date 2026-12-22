import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import {
  AdminScreen,
  Avatar,
  Card,
  EmptyState,
  SectionHeader,
  StatTile,
  adminStyles as s,
} from '@/components/admin/ui';
import { RevenueChart } from '@/components/admin/revenue-chart';
import { BARBERS, CisoColors as C } from '@/constants/ciso';
import { useSalon } from '@/state/salon';
import { useSession } from '@/state/session';
import { dashboardStats } from '@/utils/admin-stats';
import { formatLongDate } from '@/utils/dates';
import { formatEuros, formatPercent, initials } from '@/utils/format';

/** Tableau de bord du gérant : chiffres clés, chiffre d'affaires, prochains rendez-vous. */
export default function DashboardScreen() {
  const { user } = useSession();
  const { appointments, clients, services, closedWeekdays } = useSalon();

  // Heure de référence, mise à jour à chaque visite de l'onglet
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => setNow(new Date()), []));

  const stats = useMemo(
    () => dashboardStats(appointments, now, closedWeekdays),
    [appointments, now, closedWeekdays],
  );

  const today = formatLongDate(now);
  const trendLabel =
    stats.trend === null
      ? 'Sur les 7 derniers jours'
      : `${stats.trend >= 0 ? '+' : '−'}${formatPercent(Math.abs(stats.trend))} vs 7 jours précédents`;

  const maxTop = stats.topServices[0]?.count ?? 0;

  return (
    <AdminScreen
      subtitle={`${today.charAt(0).toUpperCase()}${today.slice(1)}`}
      title={`Bonjour ${user?.firstName ?? ''}`.trim()}>
      {/* Chiffres clés */}
      <View style={styles.tiles}>
        <StatTile
          icon="cash-outline"
          label="CA aujourd’hui"
          value={formatEuros(stats.todayRevenue)}
          detail={stats.todayExpected > 0 ? `+ ${formatEuros(stats.todayExpected)} prévus` : 'Journée terminée'}
        />
        <StatTile
          icon="calendar-outline"
          label="RDV aujourd’hui"
          value={String(stats.todayCount)}
          detail={`${stats.todayRemaining} restant${stats.todayRemaining > 1 ? 's' : ''}`}
        />
        <StatTile icon="trending-up-outline" label="CA 7 jours" value={formatEuros(stats.revenue7)} detail={trendLabel} />
        <StatTile
          icon="pie-chart-outline"
          label="Remplissage"
          value={formatPercent(stats.fillRate)}
          detail={`${stats.bookedNext7} RDV sur les 7 prochains jours`}
        />
      </View>

      {/* Chiffre d'affaires */}
      <SectionHeader title="Chiffre d’affaires, 7 derniers jours" />
      <Card>
        <RevenueChart days={stats.chart} />
        <Text style={[s.muted, styles.caveat]}>
          Rendez-vous terminés uniquement, en euros. Aujourd’hui est en cours.
        </Text>
      </Card>

      {/* Prochains rendez-vous */}
      <SectionHeader
        title="Prochains rendez-vous"
        actionLabel="Tout voir"
        onAction={() => router.navigate('/admin/appointments')}
      />
      {stats.todayUpcoming.length === 0 ? (
        <Card>
          <EmptyState icon="cafe-outline" title="Plus de rendez-vous aujourd’hui" />
        </Card>
      ) : (
        <Card>
          {stats.todayUpcoming.slice(0, 4).map((a, i, list) => {
            const client = clients.find((c) => c.id === a.clientId);
            const service = services.find((x) => x.id === a.serviceId);
            const barber = BARBERS.find((b) => b.id === a.barberId);
            return (
              <Pressable
                key={a.id}
                onPress={() => client && router.navigate(`/admin/clients/${encodeURIComponent(client.id)}`)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  s.row,
                  i < list.length - 1 && s.rowDivider,
                  pressed && s.pressed,
                ]}>
                <Text style={styles.time}>{a.time}</Text>
                <Avatar label={initials(client?.firstName ?? '?', client?.lastName)} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle} numberOfLines={1}>
                    {client ? `${client.firstName} ${client.lastName}`.trim() : 'Client'}
                  </Text>
                  <Text style={s.muted} numberOfLines={1}>
                    {[service?.name, barber?.name].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                <Text style={s.cardTitle}>{formatEuros(a.price)}</Text>
              </Pressable>
            );
          })}
        </Card>
      )}

      {/* Prestations */}
      <SectionHeader title="Prestations les plus faites, 30 jours" />
      <Card style={styles.topCard}>
        {stats.topServices.map(({ serviceId, count }) => {
          const service = services.find((x) => x.id === serviceId);
          return (
            <View
              key={serviceId}
              style={styles.topRow}
              accessible
              accessibilityLabel={`${service?.name ?? 'Prestation'} : ${count}`}>
              <View style={styles.topLabels}>
                <Text style={s.rowValue}>{service?.name ?? 'Prestation'}</Text>
                <Text style={s.rowValue}>{count}</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${maxTop ? (count / maxTop) * 100 : 0}%` }]} />
              </View>
            </View>
          );
        })}
        <View style={styles.noShow}>
          <Ionicons name="alert-circle-outline" size={16} color={C.danger} />
          <Text style={s.muted}>
            Absences sur 30 jours : {formatPercent(stats.noShowRate)} des rendez-vous passés
          </Text>
        </View>
      </Card>

      <Text style={[s.muted, styles.demo]}>Données de démonstration, en attendant l’API du salon.</Text>
    </AdminScreen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  caveat: { paddingBottom: 14, marginTop: -4 },
  time: { width: 46, fontSize: 15, fontWeight: '700', color: C.text },
  topCard: { paddingVertical: 16, gap: 14 },
  topRow: { gap: 6 },
  topLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, backgroundColor: C.background, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: C.accent },
  noShow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  demo: { textAlign: 'center' },
});
