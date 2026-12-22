import { useMemo } from 'react';
import { ActivityIndicator, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { StepHeader } from '@/components/booking/step-header';
import { CisoColors as C } from '@/constants/ciso';
import { useConfirmBooking } from '@/hooks/use-confirm-booking';
import { useSalon } from '@/state/salon';
import { useSession } from '@/state/session';
import { resolveBooking, type BookingDraft, type BookingParams } from '@/utils/booking';
import { addMinutes, formatLongDate } from '@/utils/dates';

/** "mardi 22 décembre" → "Mardi 22 décembre" */
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function ConfirmationScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<BookingParams>();
  const { serviceId, barberId, date, time } = params;

  const { info, activeServices } = useSalon();
  const resolution = useMemo(
    () => resolveBooking({ serviceId, barberId, date, time }, activeServices),
    [serviceId, barberId, date, time, activeServices]
  );
  const { status, error, confirm } = useConfirmBooking();
  const { user } = useSession();

  if (!resolution.ok) {
    return <InvalidBooking reason={resolution.reason} />;
  }

  const booking = resolution.booking;
  const dateLabel = capitalize(formatLongDate(booking.date));
  const pending = status === 'pending';

  if (status === 'success') {
    return <BookingSuccess booking={booking} dateLabel={dateLabel} />;
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <StepHeader step={3} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Vérifie ton rendez-vous</Text>

        <View style={styles.card}>
          <SummaryRow icon="storefront-outline" label="Salon" value={info.name} detail={info.address} />
          <SummaryRow
            icon="cut-outline"
            label="Prestation"
            value={booking.service.name}
            detail={`${booking.service.duration} min · ${booking.service.price} €`}
          />
          <SummaryRow
            icon="person-outline"
            label="Coiffeur"
            value={booking.barber?.name ?? 'Peu importe'}
            detail={booking.barber ? undefined : 'Le premier coiffeur disponible'}
          />
          <SummaryRow
            icon="calendar-outline"
            label="Date et heure"
            value={dateLabel}
            detail={`${booking.time} – ${addMinutes(booking.time, booking.service.duration)}`}
            last
          />
        </View>

        <View style={[styles.card, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.total}>{booking.service.price} €</Text>
        </View>
        <Text style={styles.muted}>Le paiement se fait au salon.</Text>
        {!user && (
          <View style={styles.notice}>
            <Ionicons name="person-circle-outline" size={20} color={C.accent} />
            <Text style={styles.noticeText}>
              Connecte-toi ou crée un compte pour confirmer. Ta réservation est gardée.
            </Text>
          </View>
        )}

        {status === 'error' && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
      </ScrollView>

      {/* Barre du bas */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          // Connexion obligatoire : sans compte, le bouton ouvre la connexion en modale
          onPress={() => (user ? confirm(booking) : router.push('/booking/login'))}
          disabled={pending}
          accessibilityRole="button"
          accessibilityLabel={user ? 'Confirmer le rendez-vous' : 'Se connecter pour confirmer'}
          accessibilityState={{ disabled: pending, busy: pending }}
          style={({ pressed }) => [
            styles.cta,
            pending && styles.ctaDisabled,
            pressed && { opacity: 0.85 },
          ]}>
          {pending ? (
            <ActivityIndicator color={C.onAccent} />
          ) : (
            <Text style={styles.ctaText}>
              {user ? 'Confirmer le rendez-vous' : 'Se connecter pour confirmer'}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

function SummaryRow({
  icon,
  label,
  value,
  detail,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  detail?: string;
  last?: boolean;
}) {
  return (
    <View
      style={[styles.row, !last && styles.rowDivider]}
      accessible
      accessibilityLabel={[label, value, detail].filter(Boolean).join(', ')}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={C.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
        {detail ? <Text style={styles.muted}>{detail}</Text> : null}
      </View>
    </View>
  );
}

function BookingSuccess({ booking, dateLabel }: { booking: BookingDraft; dateLabel: string }) {
  const { info } = useSalon();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <View style={[styles.centered, { paddingBottom: 140 + insets.bottom }]}>
        <Animated.View entering={ZoomIn.springify()} style={styles.successIcon}>
          <Ionicons name="checkmark" size={40} color={C.onAccent} />
        </Animated.View>
        <Animated.View entering={FadeIn.delay(150)} style={styles.centeredText}>
          <Text style={styles.title} accessibilityRole="header">
            C&apos;est réservé !
          </Text>
          <Text style={styles.message}>
            {booking.barber
              ? `${booking.service.name} avec ${booking.barber.name}`
              : booking.service.name}
            {'\n'}
            {dateLabel} à {booking.time}
          </Text>
          <Text style={styles.muted}>{`${info.name} · ${info.address}`}</Text>
        </Animated.View>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={goHome}
          accessibilityRole="button"
          accessibilityLabel="Revenir à l'accueil"
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}>
          <Text style={styles.ctaText}>Revenir à l&apos;accueil</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Vide la pile de réservation (retour à l'étape 1) puis affiche l'onglet Accueil. */
function goHome() {
  if (router.canDismiss()) router.dismissAll();
  router.navigate('/');
}

function InvalidBooking({ reason }: { reason: string }) {
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/booking');
  };

  return (
    <View style={[styles.screen, styles.centered, { paddingTop: insets.top + 12 }]}>
      <View style={styles.warningIcon}>
        <Ionicons name="alert-circle-outline" size={36} color={C.accent} />
      </View>
      <View style={styles.centeredText}>
        <Text style={styles.message}>Impossible d&apos;afficher ce rendez-vous</Text>
        <Text style={styles.muted}>{reason}</Text>
      </View>
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Recommencer la réservation"
        style={({ pressed }) => [styles.cta, styles.ctaInline, pressed && { opacity: 0.85 }]}>
        <Text style={styles.ctaText}>Recommencer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { padding: 20, gap: 16 },
  title: { fontSize: 30, fontWeight: '700', color: C.text },
  muted: { fontSize: 13, color: C.textMuted, marginTop: 2 },

  // Récapitulatif
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  row: { flexDirection: 'row', gap: 14, paddingVertical: 14 },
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
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  totalLabel: { fontSize: 16, fontWeight: '600', color: C.text },
  total: { fontSize: 22, fontWeight: '700', color: C.text },
  error: { fontSize: 14, fontWeight: '500', color: C.accent },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
  },
  noticeText: { flex: 1, fontSize: 14, lineHeight: 20, color: C.text },

  // Succès et erreur de paramètres
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 20 },
  centeredText: { alignItems: 'center', gap: 8 },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { fontSize: 17, fontWeight: '600', color: C.text, textAlign: 'center', lineHeight: 24 },

  // Barre du bas
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 16,
    paddingHorizontal: 20,
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  cta: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaInline: { flex: 0, alignSelf: 'stretch' },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { color: C.onAccent, fontSize: 16, fontWeight: '600' },
});
