import { useCallback, useMemo, useState, type ComponentProps } from 'react';
import { View, Text, Pressable, ScrollView, Switch, Alert, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AuthScreen } from '@/components/auth/auth-screen';
import { BARBERS, CisoColors as C } from '@/constants/ciso';
import { useSalon } from '@/state/salon';
import { useSession, type Booking, type User } from '@/state/session';
import { formatLongDate, fromISODate } from '@/utils/dates';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** "mardi 22 décembre" → "Mardi 22 décembre" */
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Date et heure du rendez-vous, pour trier et savoir s'il est passé. */
function bookingTime(b: Booking): number {
  const [h, m] = b.time.split(':').map(Number);
  const d = fromISODate(b.dateISO);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/** Onglet Profil : formulaire de connexion si personne n'est connecté, sinon le profil. */
export default function ProfileTab() {
  const { user } = useSession();
  return user ? <ProfileScreen user={user} /> : <AuthScreen />;
}

function ProfileScreen({ user }: { user: User }) {
  const insets = useSafeAreaInsets();
  const { bookings, cancelBooking, settings, updateSettings, signOut } = useSession();
  const { settings: salonSettings } = useSalon();
  const cancelDelayMs = salonSettings.cancelDelayHours * 3600 * 1000;

  // Heure de référence pour séparer « à venir » et « historique », mise à jour à chaque visite
  const [now, setNow] = useState(() => Date.now());
  useFocusEffect(useCallback(() => setNow(Date.now()), []));

  const { upcoming, history } = useMemo(() => {
    const sorted = bookings
      .filter((b) => b.userEmail === user.email)
      .sort((a, b) => bookingTime(a) - bookingTime(b));
    return {
      upcoming: sorted.filter((b) => b.status === 'confirmed' && bookingTime(b) > now),
      history: sorted.filter((b) => b.status === 'cancelled' || bookingTime(b) <= now).reverse(),
    };
  }, [bookings, now, user.email]);

  const askCancel = (booking: Booking) => {
    Alert.alert('Annuler le rendez-vous ?', 'Le créneau sera libéré pour un autre client.', [
      { text: 'Garder', style: 'cancel' },
      { text: 'Annuler le rendez-vous', style: 'destructive', onPress: () => cancelBooking(booking.id) },
    ]);
  };

  const askSignOut = () => {
    Alert.alert('Se déconnecter ?', undefined, [
      { text: 'Rester connecté', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: signOut },
    ]);
  };

  const comingSoon = () => Alert.alert('Bientôt disponible', 'Cette fonctionnalité arrive bientôt.');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 40 },
      ]}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.title} accessibilityRole="header">
        Profil
      </Text>

      {/* Identité */}
      <View style={[styles.card, styles.identity]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.firstName.charAt(0).toUpperCase() || '?'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user.firstName || 'Client'}</Text>
          <Text style={styles.muted} numberOfLines={1}>
            {user.email}
          </Text>
        </View>
      </View>

      {/* Accès gérant */}
      {user.role === 'admin' && (
        <Pressable
          onPress={() => router.navigate('/admin')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.adminCard, pressed && styles.pressed]}>
          <Ionicons name="storefront-outline" size={22} color={C.onAccent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.adminTitle}>Espace salon</Text>
            <Text style={styles.adminText}>Tableau de bord, rendez-vous, clients…</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={C.onAccent} />
        </Pressable>
      )}

      {/* Réservations */}
      <View style={styles.sectionHeader}>
        <Text style={styles.section}>Mes réservations</Text>
        {upcoming.length > 0 && (
          <Pressable onPress={() => router.navigate('/booking')} hitSlop={12} accessibilityRole="link">
            <Text style={styles.link}>Réserver</Text>
          </Pressable>
        )}
      </View>
      {upcoming.length === 0 ? (
        <View style={[styles.card, styles.empty]}>
          <View style={styles.rowIcon}>
            <Ionicons name="calendar-outline" size={18} color={C.accent} />
          </View>
          <Text style={[styles.muted, styles.emptyText]}>Aucun rendez-vous à venir.</Text>
          <Pressable
            onPress={() => router.navigate('/booking')}
            accessibilityRole="button"
            style={({ pressed }) => [styles.smallCta, pressed && styles.pressed]}>
            <Text style={styles.smallCtaText}>Réserver</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.list}>
          {upcoming.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              upcoming
              // Annulation seulement jusqu'au délai fixé par le salon
              onCancel={bookingTime(b) - now > cancelDelayMs ? () => askCancel(b) : undefined}
              cancelDelayHours={salonSettings.cancelDelayHours}
            />
          ))}
        </View>
      )}

      {history.length > 0 && (
        <>
          <Text style={styles.subsection}>Historique</Text>
          <View style={styles.list}>
            {history.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </View>
        </>
      )}

      {/* Infos */}
      <View style={styles.sectionHeader}>
        <Text style={styles.section}>Mes infos</Text>
        <Pressable
          onPress={() => router.push('/profile/edit')}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Modifier mes infos">
          <Text style={styles.link}>Modifier</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <InfoRow icon="person-outline" label="Prénom" value={user.firstName} />
        <InfoRow icon="mail-outline" label="E-mail" value={user.email} />
        <InfoRow icon="call-outline" label="Téléphone" value={user.phone} last />
      </View>

      {/* Paramètres */}
      <Text style={styles.section}>Paramètres</Text>
      <View style={styles.card}>
        <SwitchRow
          icon="notifications-outline"
          label="Notifications"
          detail="Confirmations et changements de rendez-vous"
          value={settings.notifications}
          onChange={(notifications) => updateSettings({ notifications })}
        />
        <SwitchRow
          icon="alarm-outline"
          label="Rappel la veille"
          detail="Un rappel 24 h avant ton rendez-vous"
          value={settings.notifications && settings.reminder}
          disabled={!settings.notifications}
          onChange={(reminder) => updateSettings({ reminder })}
        />
        <SwitchRow
          icon="pricetag-outline"
          label="Offres et nouveautés"
          detail="Promotions du salon, au maximum une fois par mois"
          value={settings.offers}
          onChange={(offers) => updateSettings({ offers })}
        />
        <LinkRow icon="lock-closed-outline" label="Changer le mot de passe" onPress={comingSoon} last />
      </View>

      <Pressable
        onPress={askSignOut}
        accessibilityRole="button"
        style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}>
        <Ionicons name="log-out-outline" size={20} color={C.accent} />
        <Text style={styles.signOutText}>Se déconnecter</Text>
      </Pressable>
    </ScrollView>
  );
}

function BookingCard({
  booking,
  upcoming = false,
  onCancel,
  cancelDelayHours,
}: {
  booking: Booking;
  upcoming?: boolean;
  onCancel?: () => void;
  cancelDelayHours?: number;
}) {
  const { services } = useSalon();
  const service = services.find((s) => s.id === booking.serviceId);
  const barber = BARBERS.find((b) => b.id === booking.barberId);
  const cancelled = booking.status === 'cancelled';
  const past = !upcoming;
  const dateLabel = capitalize(formatLongDate(fromISODate(booking.dateISO)));

  return (
    <View style={[styles.card, styles.booking, past && styles.bookingPast]}>
      <View style={styles.bookingTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{service?.name ?? 'Prestation'}</Text>
          <Text style={styles.muted}>
            {dateLabel} à {booking.time}
          </Text>
          <Text style={styles.muted}>
            {[barber ? `avec ${barber.name}` : null, `${booking.price} €`]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>
        {past && (
          <View style={[styles.badge, cancelled && styles.badgeCancelled]}>
            <Text style={styles.badgeText}>{cancelled ? 'Annulé' : 'Passé'}</Text>
          </View>
        )}
      </View>
      {onCancel && (
        <Pressable
          onPress={onCancel}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Annuler le rendez-vous du ${dateLabel} à ${booking.time}`}
          style={styles.cancel}>
          <Text style={styles.link}>Annuler</Text>
        </Pressable>
      )}
      {upcoming && !onCancel && (
        <Text style={styles.muted}>
          Annulation possible jusqu’à {cancelDelayHours} h avant : contacte le salon.
        </Text>
      )}
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: IconName;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]} accessible>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={C.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={[styles.rowValue, !value && styles.rowEmpty]} numberOfLines={1}>
          {value || 'Non renseigné'}
        </Text>
      </View>
    </View>
  );
}

function SwitchRow({
  icon,
  label,
  detail,
  value,
  onChange,
  disabled = false,
}: {
  icon: IconName;
  label: string;
  detail: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View style={[styles.row, styles.rowDivider, disabled && styles.disabled]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={C.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowValue}>{label}</Text>
        <Text style={styles.muted}>{detail}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        accessibilityLabel={label}
        trackColor={{ true: C.accent, false: C.border }}
        thumbColor={C.surface}
        ios_backgroundColor={C.border}
      />
    </View>
  );
}

function LinkRow({
  icon,
  label,
  onPress,
  last = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, !last && styles.rowDivider, pressed && styles.pressed]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={C.accent} />
      </View>
      <Text style={[styles.rowValue, { flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: 20, gap: 16 },
  title: { fontSize: 30, fontWeight: '700', color: C.text },

  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: C.text },
  muted: { fontSize: 13, color: C.textMuted, marginTop: 2 },
  link: { fontSize: 14, fontWeight: '600', color: C.accent },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.45 },

  // Accès gérant
  adminCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.text,
  },
  adminTitle: { fontSize: 16, fontWeight: '700', color: C.onAccent },
  adminText: { fontSize: 13, color: '#D9D4CA', marginTop: 2 },

  // Identité
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: C.onAccent, fontSize: 22, fontWeight: '700' },
  name: { fontSize: 18, fontWeight: '700', color: C.text },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  section: { fontSize: 20, fontWeight: '700', color: C.text, marginTop: 8 },
  subsection: { fontSize: 15, fontWeight: '600', color: C.textMuted },
  list: { gap: 10 },

  // Réservations
  empty: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  emptyText: { flex: 1, marginTop: 0 },
  smallCta: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallCtaText: { color: C.onAccent, fontSize: 14, fontWeight: '600' },
  booking: { paddingVertical: 14, gap: 10 },
  bookingPast: { backgroundColor: 'transparent' },
  bookingTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: C.border },
  badgeCancelled: { backgroundColor: C.accentSoft },
  badgeText: { fontSize: 12, fontWeight: '600', color: C.text },
  cancel: { alignSelf: 'flex-start' },

  // Lignes
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 12, fontWeight: '500', color: C.textMuted },
  rowValue: { fontSize: 16, fontWeight: '600', color: C.text, marginTop: 2 },
  rowEmpty: { color: C.textMuted, fontWeight: '400' },

  signOut: {
    flexDirection: 'row',
    gap: 8,
    height: 52,
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: { fontSize: 16, fontWeight: '600', color: C.accent },
});
