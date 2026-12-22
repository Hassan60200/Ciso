import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { CisoColors as C } from '@/constants/ciso';

export type AuthMode = 'login' | 'signup';

const OPTIONS: { mode: AuthMode; label: string }[] = [
  { mode: 'login', label: 'Connexion' },
  { mode: 'signup', label: 'Inscription' },
];

const PADDING = 4;

type Props = {
  mode: AuthMode;
  onChange: (mode: AuthMode) => void;
};

/** Sélecteur Connexion / Inscription avec un indicateur qui glisse. */
export function AuthModeSwitch({ mode, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const segment = width > 0 ? (width - PADDING * 2) / OPTIONS.length : 0;
  const index = OPTIONS.findIndex((o) => o.mode === mode);
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withTiming(index * segment, { duration: 220 });
  }, [index, segment, x]);

  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      style={styles.container}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="tablist">
      {segment > 0 && <Animated.View style={[styles.indicator, { width: segment }, indicatorStyle]} />}
      {OPTIONS.map((option) => {
        const selected = option.mode === mode;
        return (
          <Pressable
            key={option.mode}
            style={styles.option}
            onPress={() => onChange(option.mode)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}>
            <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: PADDING,
    borderRadius: 14,
    backgroundColor: C.border,
  },
  indicator: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: 11,
    backgroundColor: C.surface,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  option: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '600', color: C.textMuted },
  labelSelected: { color: C.text },
});
