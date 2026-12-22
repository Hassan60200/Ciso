import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import {
  AdminScreen,
  Avatar,
  Card,
  Chip,
  EmptyState,
  SearchField,
  adminStyles as s,
} from '@/components/admin/ui';
import { CisoColors as C } from '@/constants/ciso';
import { useSalon } from '@/state/salon';
import { clientStats } from '@/utils/admin-stats';
import { formatShortDate, fromISODate } from '@/utils/dates';
import { formatEuros, initials } from '@/utils/format';

type Sort = 'recent' | 'visits' | 'spent' | 'name';

const SORTS: { key: Sort; label: string }[] = [
  { key: 'recent', label: 'Récents' },
  { key: 'visits', label: 'Visites' },
  { key: 'spent', label: 'Dépenses' },
  { key: 'name', label: 'A → Z' },
];

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s/g, '');

/** Liste des clients : recherche, tri, nombre de visites et total dépensé. */
export default function ClientsScreen() {
  const { clients, appointments } = useSalon();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('recent');

  const [now, setNow] = useState(() => Date.now());
  useFocusEffect(useCallback(() => setNow(Date.now()), []));

  const rows = useMemo(() => {
    const q = normalize(query);
    return clients
      .map((client) => ({ client, stats: clientStats(appointments, client.id, now) }))
      .filter(({ client }) =>
        !q
          ? true
          : normalize(`${client.firstName}${client.lastName}${client.email}${client.phone}`).includes(q),
      )
      .sort((a, b) => {
        switch (sort) {
          case 'visits':
            return b.stats.visits - a.stats.visits;
          case 'spent':
            return b.stats.spent - a.stats.spent;
          case 'name':
            return `${a.client.firstName}${a.client.lastName}`.localeCompare(
              `${b.client.firstName}${b.client.lastName}`,
              'fr',
            );
          default:
            return (b.stats.all[0]?.dateISO ?? '').localeCompare(a.stats.all[0]?.dateISO ?? '');
        }
      });
  }, [clients, appointments, query, sort, now]);

  return (
    <AdminScreen title="Clients" subtitle={`${clients.length} clients`}>
      <SearchField value={query} onChangeText={setQuery} placeholder="Nom, e-mail ou téléphone" />
      <View style={s.chips}>
        {SORTS.map((o) => (
          <Chip key={o.key} label={o.label} selected={sort === o.key} onPress={() => setSort(o.key)} />
        ))}
      </View>

      {rows.length === 0 ? (
        <Card>
          <EmptyState icon="search" title="Aucun client trouvé" text="Vérifie l’orthographe ou cherche par téléphone." />
        </Card>
      ) : (
        <Card>
          {rows.map(({ client, stats }, i) => {
            const name = `${client.firstName} ${client.lastName}`.trim();
            const last = stats.lastVisit ? formatShortDate(fromISODate(stats.lastVisit.dateISO)) : null;
            return (
              <Pressable
                key={client.id}
                onPress={() => router.push(`/admin/clients/${encodeURIComponent(client.id)}`)}
                accessibilityRole="button"
                accessibilityLabel={`${name}, ${stats.visits} visites, ${formatEuros(stats.spent)}`}
                style={({ pressed }) => [s.row, i < rows.length - 1 && s.rowDivider, pressed && s.pressed]}>
                <Avatar label={initials(client.firstName, client.lastName)} />
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle} numberOfLines={1}>
                    {name}
                    {stats.upcoming.length > 0 ? '  ' : ''}
                    {stats.upcoming.length > 0 && (
                      <Ionicons name="calendar" size={13} color={C.accent} accessibilityLabel="RDV à venir" />
                    )}
                  </Text>
                  <Text style={s.muted} numberOfLines={1}>
                    {stats.visits} visite{stats.visits > 1 ? 's' : ''}
                    {last ? ` · dernière le ${last}` : ' · nouveau client'}
                  </Text>
                </View>
                <Text style={s.cardTitle}>{formatEuros(stats.spent)}</Text>
                <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
              </Pressable>
            );
          })}
        </Card>
      )}
    </AdminScreen>
  );
}
