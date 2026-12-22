import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, Linking, StyleSheet } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import {
  AdminScreen,
  Avatar,
  Card,
  EmptyState,
  SectionHeader,
  StatTile,
  StatusBadge,
  adminStyles as s,
  type IconName,
} from '@/components/admin/ui';
import { BARBERS, CisoColors as C } from '@/constants/ciso';
import type { Appointment } from '@/data/salon-demo';
import { useSalon } from '@/state/salon';
import { clientStats } from '@/utils/admin-stats';
import { formatShortDate, fromISODate } from '@/utils/dates';
import { formatEuros, initials } from '@/utils/format';

const HISTORY_LIMIT = 10;

/** Fiche client : contact, chiffres, rendez-vous à venir et historique. */
export default function ClientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const clientId = decodeURIComponent(id ?? '');
  const { clients, appointments, services } = useSalon();
  const client = clients.find((c) => c.id === clientId);

  const [now, setNow] = useState(() => Date.now());
  useFocusEffect(useCallback(() => setNow(Date.now()), []));
  const stats = useMemo(() => clientStats(appointments, clientId, now), [appointments, clientId, now]);
  const [showAll, setShowAll] = useState(false);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/admin/clients'));

  if (!client) {
    return (
      <AdminScreen title="Client" onBack={back}>
        <Card>
          <EmptyState icon="person-outline" title="Client introuvable" />
        </Card>
      </AdminScreen>
    );
  }

  const name = `${client.firstName} ${client.lastName}`.trim();
  const favorite = services.find((x) => x.id === stats.favoriteServiceId);
  const history = stats.all.filter((a) => !stats.upcoming.includes(a));
  const shownHistory = showAll ? history : history.slice(0, HISTORY_LIMIT);

  return (
    <AdminScreen title={name} onBack={back}>
      {/* Identité et contact */}
      <Card>
        <View style={[s.row, s.rowDivider]}>
          <Avatar label={initials(client.firstName, client.lastName)} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{name}</Text>
            <Text style={s.muted}>
              {client.id.startsWith('app:') ? 'Compte créé dans l’app' : 'Client du salon'}
            </Text>
          </View>
        </View>
        <ContactRow
          icon="call-outline"
          label="Téléphone"
          value={client.phone}
          onPress={client.phone ? () => Linking.openURL(`tel:${client.phone.replace(/\s/g, '')}`) : undefined}
        />
        <ContactRow
          icon="mail-outline"
          label="E-mail"
          value={client.email}
          onPress={() => Linking.openURL(`mailto:${client.email}`)}
          last
        />
      </Card>

      {/* Chiffres */}
      <View style={styles.tiles}>
        <StatTile icon="cut-outline" label="Visites" value={String(stats.visits)} />
        <StatTile icon="cash-outline" label="Dépensé" value={formatEuros(stats.spent)} />
        <StatTile icon="alert-circle-outline" label="Absences" value={String(stats.noShows)} />
        <StatTile icon="star-outline" label="Prestation favorite" value={favorite?.name ?? '—'} />
      </View>

      <SectionHeader title="À venir" />
      {stats.upcoming.length === 0 ? (
        <Card>
          <EmptyState icon="calendar-clear-outline" title="Aucun rendez-vous à venir" />
        </Card>
      ) : (
        <Card>
          {stats.upcoming.map((a, i) => (
            <AppointmentRow key={a.id} appointment={a} last={i === stats.upcoming.length - 1} />
          ))}
        </Card>
      )}

      <SectionHeader title="Historique" />
      {history.length === 0 ? (
        <Card>
          <EmptyState icon="time-outline" title="Pas encore de visite" />
        </Card>
      ) : (
        <Card>
          {shownHistory.map((a, i) => (
            <AppointmentRow key={a.id} appointment={a} last={i === shownHistory.length - 1} />
          ))}
        </Card>
      )}
      {history.length > HISTORY_LIMIT && (
        <Pressable onPress={() => setShowAll((v) => !v)} accessibilityRole="button" hitSlop={10}>
          <Text style={[s.link, { textAlign: 'center' }]}>
            {showAll ? 'Voir moins' : `Voir les ${history.length} rendez-vous`}
          </Text>
        </Pressable>
      )}
    </AdminScreen>
  );
}

function ContactRow({
  icon,
  label,
  value,
  onPress,
  last = false,
}: {
  icon: IconName;
  label: string;
  value: string;
  onPress?: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'link' : 'text'}
      style={({ pressed }) => [s.row, !last && s.rowDivider, pressed && s.pressed]}>
      <View style={s.rowIcon}>
        <Ionicons name={icon} size={18} color={C.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.rowLabel}>{label}</Text>
        <Text style={[s.rowValue, !value && { color: C.textMuted, fontWeight: '400' }]} numberOfLines={1}>
          {value || 'Non renseigné'}
        </Text>
      </View>
      {onPress && <Ionicons name="open-outline" size={18} color={C.textMuted} />}
    </Pressable>
  );
}

function AppointmentRow({ appointment: a, last }: { appointment: Appointment; last: boolean }) {
  const { services } = useSalon();
  const service = services.find((x) => x.id === a.serviceId);
  const barber = BARBERS.find((b) => b.id === a.barberId);
  return (
    <View style={[s.row, !last && s.rowDivider]}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.cardTitle}>
          {formatShortDate(fromISODate(a.dateISO))} · {a.time}
        </Text>
        <Text style={s.muted}>
          {[service?.name, barber ? `avec ${barber.name}` : null].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <Text style={s.cardTitle}>{formatEuros(a.price)}</Text>
        <StatusBadge status={a.status} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 18, fontWeight: '700', color: C.text },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
