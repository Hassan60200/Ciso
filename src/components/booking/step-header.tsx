import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { CisoColors as C } from '@/constants/ciso';

type Props = {
  step: number;
  total?: number;
};

/** En-tête commun aux étapes de réservation : retour + "Étape x sur y" + barre de progression. */
export function StepHeader({ step, total = 3 }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {router.canGoBack() ? (
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            style={styles.backButton}>
            <Ionicons name="chevron-back" size={20} color={C.text} />
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
        <Text style={styles.label}>
          Étape {step} sur {total}
        </Text>
        <View style={styles.spacer} />
      </View>

      <View style={styles.progress}>
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            style={[styles.segment, { backgroundColor: i < step ? C.accent : C.border }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: 20, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spacer: { width: 44 },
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
  label: { fontSize: 14, fontWeight: '500', color: C.textMuted },
  progress: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
});
