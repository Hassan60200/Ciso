// Briques d'interface de l'espace salon (même design que la partie client)

import type { ComponentProps, ReactNode } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { CisoColors as C } from '@/constants/ciso';
import type { AppointmentStatus } from '@/data/salon-demo';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Écran admin défilant : titre, sous-titre, action à droite. */
export function AdminScreen({
  title,
  subtitle,
  action,
  children,
  onBack,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  /** Affiche un bouton retour au-dessus du titre. */
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {onBack && (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          style={styles.backButton}>
          <Ionicons name="chevron-back" size={20} color={C.text} />
        </Pressable>
      )}
      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          {!!subtitle && <Text style={styles.muted}>{subtitle}</Text>}
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
        </View>
        {action}
      </View>
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.section} accessibilityRole="header">
        {title}
      </Text>
      {actionLabel && onAction && (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="button">
          <Text style={styles.link}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Petit bouton rond avec icône (ex. : « + » pour ajouter). */
export function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Ionicons name={icon} size={22} color={C.onAccent} />
    </Pressable>
  );
}

/** Tuile chiffre clé : libellé, grande valeur, détail. */
export function StatTile({
  icon,
  label,
  value,
  detail,
}: {
  icon: IconName;
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label} : ${value}. ${detail ?? ''}`}>
      <View style={styles.tileIcon}>
        <Ionicons name={icon} size={16} color={C.accent} />
      </View>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {!!detail && (
        <Text style={styles.muted} numberOfLines={2}>
          {detail}
        </Text>
      )}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; icon: IconName; color: string; background: string }
> = {
  confirmed: { label: 'À venir', icon: 'time-outline', color: C.accent, background: C.accentSoft },
  done: { label: 'Terminé', icon: 'checkmark-circle-outline', color: C.success, background: C.successSoft },
  no_show: { label: 'Absent', icon: 'alert-circle-outline', color: C.danger, background: C.dangerSoft },
  cancelled: { label: 'Annulé', icon: 'close-circle-outline', color: C.textMuted, background: C.border },
};

/** Statut d'un rendez-vous : toujours une icône + un libellé, jamais la couleur seule. */
export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const meta = STATUS_META[status];
  return (
    <View style={[styles.badge, { backgroundColor: meta.background }]}>
      <Ionicons name={meta.icon} size={13} color={meta.color} />
      <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.search}>
      <Ionicons name="search" size={18} color={C.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.radioIdle}
        selectionColor={C.accent}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        accessibilityLabel={placeholder}
        style={styles.searchInput}
      />
    </View>
  );
}

export function EmptyState({ icon, title, text }: { icon: IconName; title: string; text?: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={22} color={C.accent} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {!!text && <Text style={[styles.muted, { textAlign: 'center' }]}>{text}</Text>}
    </View>
  );
}

export function Avatar({ label, size = 44 }: { label: string; size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.36 }]}>{label}</Text>
    </View>
  );
}

export const adminStyles = StyleSheet.create({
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
  rowValue: { fontSize: 16, fontWeight: '600', color: C.text },
  cardTitle: { fontSize: 16, fontWeight: '600', color: C.text },
  muted: { fontSize: 13, color: C.textMuted, marginTop: 2 },
  link: { fontSize: 14, fontWeight: '600', color: C.accent },
  pressed: { opacity: 0.7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cta: {
    height: 52,
    borderRadius: 14,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: C.onAccent, fontSize: 16, fontWeight: '600' },
  secondary: {
    flexDirection: 'row',
    gap: 8,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { fontSize: 16, fontWeight: '600', color: C.accent },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: 20, gap: 16, width: '100%', maxWidth: 720, alignSelf: 'center' },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  title: { fontSize: 30, fontWeight: '700', color: C.text },
  muted: { fontSize: 13, color: C.textMuted, marginTop: 2 },
  link: { fontSize: 14, fontWeight: '600', color: C.accent },
  pressed: { opacity: 0.7 },

  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
    paddingHorizontal: 16,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  section: { fontSize: 20, fontWeight: '700', color: C.text },

  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: 14,
    gap: 4,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
  },
  tileIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  tileLabel: { fontSize: 13, fontWeight: '500', color: C.textMuted },
  tileValue: { fontSize: 24, fontWeight: '700', color: C.text },

  chip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: C.text, borderColor: C.text },
  chipText: { fontSize: 14, fontWeight: '600', color: C.text },
  chipTextSelected: { color: C.onAccent },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },

  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  searchInput: { flex: 1, height: '100%', fontSize: 16, color: C.text },

  empty: { alignItems: 'center', gap: 8, paddingVertical: 32 },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: C.text },

  avatar: { backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '700', color: C.accent },
});
