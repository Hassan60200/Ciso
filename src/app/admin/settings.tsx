import { useState } from 'react';
import { View, Text, Pressable, Switch, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AdminScreen, Card, Chip, SectionHeader, adminStyles as s } from '@/components/admin/ui';
import { AuthField } from '@/components/auth/auth-field';
import { AFTERNOON_SLOTS, CisoColors as C, MORNING_SLOTS } from '@/constants/ciso';
import { useSalon } from '@/state/salon';
import { useSession } from '@/state/session';
import { addMinutes } from '@/utils/dates';

const WEEK = [1, 2, 3, 4, 5, 6, 0]; // du lundi au dimanche
const DAY_NAMES = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const DAYS_AHEAD_OPTIONS = [7, 14, 21, 30];
const CANCEL_OPTIONS = [2, 12, 24, 48];

// Horaires déduits des créneaux proposés (dernier créneau + 30 min)
const HOURS = `${MORNING_SLOTS[0]} – ${addMinutes(MORNING_SLOTS.at(-1)!, 30)} · ${AFTERNOON_SLOTS[0]} – ${addMinutes(AFTERNOON_SLOTS.at(-1)!, 30)}`;

/** Réglages du salon : infos, jours d'ouverture, règles de réservation, compte. */
export default function SettingsScreen() {
  const { info, updateInfo, settings, updateSettings } = useSalon();
  const { user, signOut } = useSession();

  const [draft, setDraft] = useState(info);
  const [saved, setSaved] = useState(false);
  const dirty = draft.name !== info.name || draft.address !== info.address || draft.phone !== info.phone;

  const saveInfo = () => {
    if (!draft.name.trim()) return;
    updateInfo({ name: draft.name.trim(), address: draft.address.trim(), phone: draft.phone.trim() });
    setSaved(true);
  };

  const toggleDay = (day: number, open: boolean) => {
    const openDays = [...settings.openDays];
    openDays[day] = open;
    if (!openDays.some(Boolean)) {
      Alert.alert('Au moins un jour ouvert', 'Le salon doit rester ouvert au moins un jour par semaine.');
      return;
    }
    updateSettings({ openDays });
  };

  const askSignOut = () =>
    Alert.alert('Se déconnecter ?', undefined, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: () => {
          signOut();
          router.replace('/profile');
        },
      },
    ]);

  return (
    <AdminScreen title="Réglages">
      {/* Salon */}
      <SectionHeader title="Le salon" />
      <AuthField
        label="Nom"
        icon="storefront-outline"
        value={draft.name}
        onChangeText={(name) => {
          setDraft((d) => ({ ...d, name }));
          setSaved(false);
        }}
        error={!draft.name.trim() ? 'Le nom est obligatoire' : undefined}
      />
      <AuthField
        label="Adresse"
        icon="location-outline"
        placeholder="12 rue de la Paix, 75002 Paris"
        value={draft.address}
        onChangeText={(address) => {
          setDraft((d) => ({ ...d, address }));
          setSaved(false);
        }}
        autoComplete="street-address"
      />
      <AuthField
        label="Téléphone"
        icon="call-outline"
        placeholder="01 23 45 67 89"
        value={draft.phone}
        onChangeText={(phone) => {
          setDraft((d) => ({ ...d, phone }));
          setSaved(false);
        }}
        keyboardType="phone-pad"
      />
      <Pressable
        onPress={saveInfo}
        disabled={!dirty || !draft.name.trim()}
        accessibilityRole="button"
        accessibilityState={{ disabled: !dirty }}
        style={({ pressed }) => [s.cta, (!dirty || !draft.name.trim()) && styles.disabled, pressed && s.pressed]}>
        <Text style={s.ctaText}>{saved && !dirty ? 'Enregistré' : 'Enregistrer'}</Text>
      </Pressable>

      {/* Horaires */}
      <SectionHeader title="Jours d’ouverture" />
      <Text style={s.muted}>Horaires : {HOURS}</Text>
      <Card>
        {WEEK.map((day, i) => {
          const open = settings.openDays[day];
          return (
            <View key={day} style={[s.row, i < WEEK.length - 1 && s.rowDivider]}>
              <Text style={[s.rowValue, { flex: 1 }]}>{DAY_NAMES[day]}</Text>
              <Text style={[s.muted, styles.state]}>{open ? 'Ouvert' : 'Fermé'}</Text>
              <Switch
                value={open}
                onValueChange={(value) => toggleDay(day, value)}
                accessibilityLabel={`${DAY_NAMES[day]} ouvert`}
                trackColor={{ true: C.accent, false: C.border }}
                thumbColor={C.surface}
                ios_backgroundColor={C.border}
              />
            </View>
          );
        })}
      </Card>

      {/* Réservation */}
      <SectionHeader title="Réservation en ligne" />
      <Card style={styles.block}>
        <Text style={s.rowValue}>Réservable jusqu’à</Text>
        <View style={s.chips}>
          {DAYS_AHEAD_OPTIONS.map((n) => (
            <Chip
              key={n}
              label={`${n} jours`}
              selected={settings.daysAhead === n}
              onPress={() => updateSettings({ daysAhead: n })}
            />
          ))}
        </View>
        <View style={styles.separator} />
        <Text style={s.rowValue}>Annulation par le client</Text>
        <Text style={s.muted}>Jusqu’à combien d’heures avant le rendez-vous</Text>
        <View style={s.chips}>
          {CANCEL_OPTIONS.map((n) => (
            <Chip
              key={n}
              label={`${n} h`}
              selected={settings.cancelDelayHours === n}
              onPress={() => updateSettings({ cancelDelayHours: n })}
            />
          ))}
        </View>
      </Card>

      {/* Compte */}
      <SectionHeader title="Compte" />
      <Card>
        <View style={[s.row, s.rowDivider]}>
          <View style={s.rowIcon}>
            <Ionicons name="person-outline" size={18} color={C.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.rowLabel}>Connecté en tant que gérant</Text>
            <Text style={s.rowValue} numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => router.navigate('/')}
          accessibilityRole="button"
          style={({ pressed }) => [s.row, pressed && s.pressed]}>
          <View style={s.rowIcon}>
            <Ionicons name="phone-portrait-outline" size={18} color={C.accent} />
          </View>
          <Text style={[s.rowValue, { flex: 1 }]}>Voir l’app côté client</Text>
          <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
        </Pressable>
      </Card>

      <Pressable
        onPress={askSignOut}
        accessibilityRole="button"
        style={({ pressed }) => [s.secondary, pressed && s.pressed]}>
        <Ionicons name="log-out-outline" size={20} color={C.accent} />
        <Text style={s.secondaryText}>Se déconnecter</Text>
      </Pressable>
    </AdminScreen>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.4 },
  state: { marginTop: 0, marginRight: 4 },
  block: { paddingVertical: 16, gap: 10 },
  separator: { height: 1, backgroundColor: C.border, marginVertical: 4 },
});
