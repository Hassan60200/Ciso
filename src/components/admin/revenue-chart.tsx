import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

import { CisoColors as C } from '@/constants/ciso';
import { formatEuros, formatNumber } from '@/utils/format';

export type RevenueDay = {
  key: string;
  label: string; // "Lun"
  fullLabel: string; // "lundi 15 décembre"
  value: number;
  isToday?: boolean;
};

const PLOT_HEIGHT = 140;
const BAR_MAX_WIDTH = 24;

/** Arrondit vers le haut à une graduation « propre » (100, 200, 250, 500…). */
function niceMax(max: number): number {
  if (max <= 0) return 100;
  const pow = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * pow >= max) ?? 10;
  return step * pow;
}

/**
 * Colonnes du chiffre d'affaires par jour : une seule série (cuivre), coins arrondis en haut,
 * valeurs affichées seulement sur le maximum et sur aujourd'hui. Un appui sur une colonne
 * affiche sa valeur au-dessus du graphique.
 */
export function RevenueChart({ days }: { days: RevenueDay[] }) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const top = niceMax(Math.max(...days.map((d) => d.value)));
  const maxValue = Math.max(...days.map((d) => d.value));
  const selected = days.find((d) => d.key === selectedKey);

  return (
    <View style={styles.wrapper}>
      {/* Lecture de la colonne touchée */}
      <Text style={styles.readout} accessibilityLiveRegion="polite">
        {selected
          ? `${selected.fullLabel.charAt(0).toUpperCase()}${selected.fullLabel.slice(1)} : ${formatEuros(selected.value)}`
          : 'Touche une colonne pour voir le détail'}
      </Text>

      <View style={styles.plotRow}>
        {/* Axe vertical : 3 graduations */}
        <View style={styles.axis}>
          {[top, top / 2, 0].map((tick) => (
            <Text key={tick} style={styles.tick}>
              {formatNumber(tick)}
            </Text>
          ))}
        </View>

        <View style={styles.plot}>
          {/* Lignes de repère (fines, discrètes) */}
          {[0, 0.5, 1].map((ratio) => (
            <View key={ratio} style={[styles.gridline, { bottom: ratio * PLOT_HEIGHT }]} />
          ))}

          <View style={styles.columns}>
            {days.map((d) => {
              const height = top > 0 ? (d.value / top) * PLOT_HEIGHT : 0;
              const isSelected = d.key === selectedKey;
              const showLabel = d.value > 0 && (d.value === maxValue || d.isToday || isSelected);
              return (
                <Pressable
                  key={d.key}
                  onPress={() => setSelectedKey(isSelected ? null : d.key)}
                  style={styles.slot}
                  accessibilityRole="button"
                  accessibilityLabel={`${d.fullLabel} : ${formatEuros(d.value)}`}
                  accessibilityState={{ selected: isSelected }}>
                  {showLabel && <Text style={styles.valueLabel}>{formatNumber(d.value)}</Text>}
                  <View
                    style={[
                      styles.bar,
                      { height: Math.max(height, d.value > 0 ? 2 : 0) },
                      selectedKey !== null && !isSelected && styles.barDimmed,
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Jours */}
      <View style={styles.labelsRow}>
        <View style={styles.axis} />
        {days.map((d) => (
          <Text key={d.key} style={[styles.dayLabel, d.isToday && styles.dayLabelToday]}>
            {d.isToday ? 'Auj.' : d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const AXIS_WIDTH = 40;

const styles = StyleSheet.create({
  wrapper: { gap: 8, paddingVertical: 16 },
  readout: { fontSize: 14, fontWeight: '600', color: C.text, minHeight: 20 },
  plotRow: { flexDirection: 'row', height: PLOT_HEIGHT + 18, alignItems: 'flex-end' },
  axis: {
    width: AXIS_WIDTH,
    height: PLOT_HEIGHT + 14,
    justifyContent: 'space-between',
    paddingBottom: 0,
    marginBottom: -6,
  },
  tick: { fontSize: 11, color: C.textMuted },
  plot: { flex: 1, height: PLOT_HEIGHT, justifyContent: 'flex-end' },
  gridline: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: C.border },
  columns: { flexDirection: 'row', alignItems: 'flex-end', height: PLOT_HEIGHT + 18, marginBottom: 0 },
  slot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: {
    width: BAR_MAX_WIDTH,
    backgroundColor: C.accent,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  barDimmed: { opacity: 0.35 },
  valueLabel: { fontSize: 11, fontWeight: '600', color: C.text, marginBottom: 4 },
  labelsRow: { flexDirection: 'row' },
  dayLabel: { flex: 1, textAlign: 'center', fontSize: 12, color: C.textMuted },
  dayLabelToday: { color: C.text, fontWeight: '700' },
});
