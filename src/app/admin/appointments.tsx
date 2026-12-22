import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert, StyleSheet, type AlertButton } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import {
  AdminScreen,
  Card,
  Chip,
  EmptyState,
  StatusBadge,
  adminStyles as s,
} from '@/components/admin/ui';
import { BARBERS, CisoColors as C } from '@/constants/ciso';
import type { Appointment, AppointmentStatus } from '@/data/salon-demo';
import { useSalon } from '@/state/salon';
import { appointmentTime } from '@/utils/admin-stats';
import { dayShort, formatLongDate, toISODate } from '@/utils/dates';
import { formatEuros } from '@/utils/format';

const ALL = 'all';
const PAST_DAYS = 7;

/** Agenda du salon : un jour à la fois, filtrable par coiffeur, avec changement de statut. */
export default function AppointmentsScreen() {
  const { appointments, clients, services, settings, closedWeekdays, setAppointmentStatus } = useSalon();

  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => setNow(new Date()), []));

  // De 7 jours en arrière jusqu'à la fin de la période de réservation
  const days = useMemo(() => {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: PAST_DAYS + settings.daysAhead }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i - PAST_DAYS);
      return d;
    });
  }, [now, settings.daysAhead]);

  const todayISO = toISODate(now);
  const [dateISO, setDateISO] = useState(todayISO);
  const [barberId, setBarberId] = useState(ALL);

  const list = useMemo(
    () =>
      appointments
        .filter((a) => a.dateISO === dateISO && (barberId === ALL || a.barberId === barberId))
        .sort((a, b) => appointmentTime(a) - appointmentTime(b) || a.barberId.localeCompare(b.barberId)),
    [appointments, dateISO, barberId],
  );
  const active = list.filter((a) => a.status !== 'cancelled');
  const total = active.reduce((sum, a) => sum + a.price, 0);
  const selectedDate = days.find((d) => toISODate(d) === dateISO) ?? now;
  const closed = closedWeekdays.includes(selectedDate.getDay());

  const openActions = (a: Appointment) => {
    const client = clients.find((c) => c.id === a.clientId);
    const name = client ? `${client.firstName} ${client.lastName}`.trim() : 'Client';
    const isPast = appointmentTime(a) <= now.getTime();
    const set = (status: AppointmentStatus) => () => setAppointmentStatus(a.id, status);

    const buttons: AlertButton[] = [];
    if (a.status === 'confirmed') {
      if (isPast) {
        buttons.push({ text: 'Marquer terminé', onPress: set('done') });
        buttons.push({ text: 'Client absent', onPress: set('no_show') });
      }
      buttons.push({
        text: 'Annuler le rendez-vous',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Annuler ce rendez-vous ?', 'Le créneau sera de nouveau proposé aux clients.', [
            { text: 'Garder', style: 'cancel' },
            { text: 'Annuler le rendez-vous', style: 'destructive', onPress: set('cancelled') },
          ]),
      });
    } else if (a.status === 'done' || a.status === 'no_show') {
      buttons.push({ text: a.status === 'done' ? 'Client absent' : 'Marquer terminé', onPress: set(a.status === 'done' ? 'no_show' : 'done') });
    }
    if (client) {
      buttons.push({
        text: 'Voir la fiche client',
        onPress: () => router.navigate(`/admin/clients/${encodeURIComponent(client.id)}`),
      });
    }
    buttons.push({ text: 'Fermer', style: 'cancel' });

    Alert.alert(`${a.time} · ${name}`, services.find((x) => x.id === a.serviceId)?.name, buttons);
  };

  return (
    <AdminScreen title="Rendez-vous">
      {/* Jours */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.days}
        contentOffset={{ x: PAST_DAYS * 62 - 20, y: 0 }}>
        {days.map((d) => {
          const iso = toISODate(d);
          const selected = iso === dateISO;
          const isClosed = closedWeekdays.includes(d.getDay());
          return (
            <Pressable
              key={iso}
              onPress={() => setDateISO(iso)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${formatLongDate(d)}${isClosed ? ', fermé' : ''}`}
              style={[styles.day, selected && styles.daySelected, isClosed && !selected && styles.dayClosed]}>
              <Text style={[styles.dayName, selected && styles.onDark]}>
                {iso === todayISO ? 'Auj.' : dayShort(d)}
              </Text>
              <Text style={[styles.dayNumber, selected && styles.onDark]}>{d.getDate()}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Coiffeurs */}
      <View style={s.chips}>
        <Chip label="Tous" selected={barberId === ALL} onPress={() => setBarberId(ALL)} />
        {BARBERS.map((b) => (
          <Chip key={b.id} label={b.name} selected={barberId === b.id} onPress={() => setBarberId(b.id)} />
        ))}
      </View>

      <Text style={s.muted}>
        {`${formatLongDate(selectedDate).charAt(0).toUpperCase()}${formatLongDate(selectedDate).slice(1)}`}
        {closed
          ? ' · fermé'
          : ` · ${active.length} rendez-vous · ${formatEuros(total)}`}
      </Text>

      {list.length === 0 ? (
        <Card>
          <EmptyState
            icon={closed ? 'moon-outline' : 'calendar-clear-outline'}
            title={closed ? 'Salon fermé ce jour-là' : 'Aucun rendez-vous'}
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {list.map((a) => {
            const client = clients.find((c) => c.id === a.clientId);
            const service = services.find((x) => x.id === a.serviceId);
            const barber = BARBERS.find((b) => b.id === a.barberId);
            const cancelled = a.status === 'cancelled';
            return (
              <Pressable
                key={a.id}
                onPress={() => openActions(a)}
                accessibilityRole="button"
                accessibilityHint="Changer le statut ou voir la fiche client"
                style={({ pressed }) => [styles.item, cancelled && styles.itemCancelled, pressed && s.pressed]}>
                <View style={styles.timeCol}>
                  <Text style={[styles.time, cancelled && styles.strike]}>{a.time}</Text>
                  {barberId === ALL && <Text style={s.muted}>{barber?.name}</Text>}
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.cardTitle} numberOfLines={1}>
                    {client ? `${client.firstName} ${client.lastName}`.trim() : 'Client'}
                    {a.source === 'app' ? '  · app' : ''}
                  </Text>
                  <Text style={s.muted} numberOfLines={1}>
                    {service?.name ?? 'Prestation'} · {formatEuros(a.price)}
                  </Text>
                  <StatusBadge status={a.status} />
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </AdminScreen>
  );
}

const styles = StyleSheet.create({
  days: { gap: 8, paddingRight: 20 },
  day: {
    width: 54,
    height: 64,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  daySelected: { backgroundColor: C.text, borderColor: C.text },
  dayClosed: { backgroundColor: 'transparent', borderStyle: 'dashed', borderColor: C.radioIdle },
  dayName: { fontSize: 12, color: C.textMuted },
  dayNumber: { fontSize: 18, fontWeight: '600', color: C.text },
  onDark: { color: C.onAccent },

  list: { gap: 10 },
  item: {
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
  },
  itemCancelled: { backgroundColor: 'transparent' },
  timeCol: { width: 56 },
  time: { fontSize: 17, fontWeight: '700', color: C.text },
  strike: { textDecorationLine: 'line-through', color: C.textMuted },
});
