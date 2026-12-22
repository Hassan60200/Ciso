import { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { StepHeader } from '@/components/booking/step-header';
import {
  AFTERNOON_SLOTS,
  ANY_BARBER_ID,
  BARBERS,
  CisoColors as C,
  MORNING_SLOTS,
} from '@/constants/ciso';
import { useSalon } from '@/state/salon';
import { isDayClosed, isSlotAvailable } from '@/utils/availability';
import {
  dayShort,
  formatMonthYear,
  formatShortDate,
  fromISODate,
  getNextDays,
  toISODate,
} from '@/utils/dates';

export default function CreneauScreen() {
  const insets = useSafeAreaInsets();
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const { activeServices, appointments, settings, closedWeekdays } = useSalon();
  const service = activeServices.find((s) => s.id === serviceId);

  const days = useMemo(() => getNextDays(settings.daysAhead), [settings.daysAhead]);
  const firstOpenDay = days.find((d) => !isDayClosed(d, closedWeekdays)) ?? days[0];

  const [barberId, setBarberId] = useState(ANY_BARBER_ID);
  const [dateISO, setDateISO] = useState(toISODate(firstOpenDay));
  const [selectedTime, setTime] = useState<string | null>(null);

  // On n'affiche que les créneaux encore libres (ni passés, ni déjà réservés)
  const morning = useMemo(
    () => MORNING_SLOTS.filter((t) => isSlotAvailable(dateISO, t, barberId, appointments)),
    [dateISO, barberId, appointments],
  );
  const afternoon = useMemo(
    () => AFTERNOON_SLOTS.filter((t) => isSlotAvailable(dateISO, t, barberId, appointments)),
    [dateISO, barberId, appointments],
  );
  const noSlots = morning.length === 0 && afternoon.length === 0;
  // Un créneau choisi qui vient d'être réservé n'est plus valable
  const time =
    selectedTime && (morning.includes(selectedTime) || afternoon.includes(selectedTime))
      ? selectedTime
      : null;

  // Changer de jour ou de coiffeur annule le créneau choisi
  const selectBarber = (id: string) => {
    setBarberId(id);
    setTime(null);
  };
  const selectDay = (iso: string) => {
    setDateISO(iso);
    setTime(null);
  };

  const handleContinue = () => {
    if (!service || !time) return;
    router.push({
      pathname: '/booking/confirmation',
      params: { serviceId: service.id, barberId, date: dateISO, time },
    });
  };

  const selectedDate = fromISODate(dateISO);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <StepHeader step={2} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Quand veux-tu venir ?</Text>

        {/* Coiffeur */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Coiffeur</Text>
          <View style={styles.barbers} accessibilityRole="radiogroup">
            <BarberChoice
              label="Peu importe"
              selected={barberId === ANY_BARBER_ID}
              onPress={() => selectBarber(ANY_BARBER_ID)}
              icon
            />
            {BARBERS.map((b) => (
              <BarberChoice
                key={b.id}
                label={b.name}
                selected={barberId === b.id}
                onPress={() => selectBarber(b.id)}
              />
            ))}
          </View>
        </View>

        {/* Jours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{formatMonthYear(selectedDate)}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.days}>
            {days.map((d) => {
              const iso = toISODate(d);
              const closed = isDayClosed(d, closedWeekdays);
              const selected = iso === dateISO;
              return (
                <Pressable
                  key={iso}
                  disabled={closed}
                  onPress={() => selectDay(iso)}
                  accessibilityRole="button"
                  accessibilityState={{ selected, disabled: closed }}
                  accessibilityLabel={closed ? `${formatShortDate(d)}, fermé` : formatShortDate(d)}
                  style={[styles.day, selected && styles.daySelected, closed && styles.dayClosed]}>
                  <Text style={[styles.dayName, selected && styles.dayNameSelected]}>
                    {dayShort(d)}
                  </Text>
                  <Text
                    style={[
                      styles.dayNumber,
                      selected && styles.textOnDark,
                      closed && styles.strike,
                    ]}>
                    {d.getDate()}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Créneaux */}
        {noSlots ? (
          <View style={styles.empty}>
            <Ionicons name="calendar-clear-outline" size={22} color={C.accent} />
            <Text style={styles.emptyText}>
              Plus aucun créneau libre ce jour-là. Essaie un autre jour
              {barberId === ANY_BARBER_ID ? '.' : ' ou un autre coiffeur.'}
            </Text>
          </View>
        ) : (
          <>
            <SlotGroup title="Matin" slots={morning} selected={time} onSelect={setTime} />
            <SlotGroup title="Après-midi" slots={afternoon} selected={time} onSelect={setTime} />
          </>
        )}
      </ScrollView>

      {/* Barre du bas */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <View style={{ flexShrink: 1 }}>
          <Text style={styles.muted} numberOfLines={1}>
            {service ? `${service.name} · ${service.price} €` : 'Aucune prestation'}
          </Text>
          <Text style={styles.summary} numberOfLines={1}>
            {time ? `${formatShortDate(selectedDate)} · ${time}` : 'Choisis un créneau'}
          </Text>
        </View>
        <Pressable
          onPress={handleContinue}
          disabled={!time || !service}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.cta,
            (!time || !service) && styles.ctaDisabled,
            pressed && { opacity: 0.85 },
          ]}>
          <Text style={styles.ctaText}>Continuer</Text>
        </Pressable>
      </View>
    </View>
  );
}

function BarberChoice({
  label,
  selected,
  onPress,
  icon = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={styles.barber}>
      <View
        style={[
          styles.avatar,
          icon ? styles.avatarAny : styles.avatarPerson,
          selected && styles.avatarSelected,
        ]}>
        {icon ? (
          <Ionicons name="people-outline" size={22} color={C.accent} />
        ) : (
          <Text style={styles.avatarText}>{label.charAt(0)}</Text>
        )}
      </View>
      <Text
        style={[styles.barberName, selected && styles.barberNameSelected]}
        numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

function SlotGroup({
  title,
  slots,
  selected,
  onSelect,
}: {
  title: string;
  slots: string[]; // uniquement les créneaux libres
  selected: string | null;
  onSelect: (time: string) => void;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {slots.length === 0 ? (
        <Text style={styles.muted}>Complet</Text>
      ) : (
        <View style={styles.slots}>
          {slots.map((t) => {
            const isSelected = t === selected;
            return (
              <Pressable
                key={t}
                onPress={() => onSelect(t)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={t}
                style={[styles.slot, isSelected && styles.slotSelected]}>
                <Text style={[styles.slotText, isSelected && styles.textOnDark]}>{t}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { padding: 20, gap: 22 },
  title: { fontSize: 30, fontWeight: '700', color: C.text },
  section: { gap: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: C.text },
  muted: { fontSize: 13, color: C.textMuted },

  // Coiffeurs
  barbers: { flexDirection: 'row', gap: 14 },
  barber: { width: 64, alignItems: 'center', gap: 6 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarAny: { backgroundColor: C.accentSoft },
  avatarPerson: { backgroundColor: C.text },
  avatarSelected: { borderColor: C.accent },
  avatarText: { color: C.background, fontSize: 16, fontWeight: '600' },
  barberName: { fontSize: 12, color: C.textMuted },
  barberNameSelected: { color: C.accent, fontWeight: '600' },

  // Jours
  days: { gap: 6 },
  day: {
    width: 52,
    height: 68,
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
  dayNameSelected: { color: '#D9D4CA' },
  dayNumber: { fontSize: 18, fontWeight: '600', color: C.text },

  // Créneaux : 4 par ligne
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    width: '22.9%',
    height: 44,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotSelected: { backgroundColor: C.accent, borderColor: C.accent },
  slotText: { fontSize: 15, fontWeight: '500', color: C.text },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: C.accentSoft,
  },
  emptyText: { flex: 1, fontSize: 14, lineHeight: 20, color: C.text },

  textOnDark: { color: C.onAccent },
  strike: { textDecorationLine: 'line-through', color: '#6B665E' },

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
  summary: { fontSize: 15, fontWeight: '600', color: C.text, marginTop: 2 },
  cta: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { color: C.onAccent, fontSize: 16, fontWeight: '600' },
});
