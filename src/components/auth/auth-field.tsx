import { useState, type ComponentProps, type Ref } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, type TextInputInstance } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { CisoColors as C } from '@/constants/ciso';

type Props = Omit<ComponentProps<typeof TextInput>, 'style'> & {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  error?: string;
  /** Champ mot de passe : texte masqué avec un bouton pour l'afficher. */
  password?: boolean;
  ref?: Ref<TextInputInstance>;
};

/** Champ de formulaire : libellé, icône, message d'erreur et affichage du mot de passe. */
export function AuthField({ label, icon, error, password, ref, onFocus, onBlur, ...input }: Props) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && styles.boxFocused, !!error && styles.boxError]}>
        <Ionicons name={icon} size={18} color={focused ? C.accent : C.textMuted} />
        <TextInput
          ref={ref}
          style={styles.input}
          placeholderTextColor={C.radioIdle}
          selectionColor={C.accent}
          secureTextEntry={password && !visible}
          autoCorrect={false}
          accessibilityLabel={label}
          accessibilityHint={error}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...input}
        />
        {password && (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.textMuted} />
          </Pressable>
        )}
      </View>
      {!!error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: C.text },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  boxFocused: { borderColor: C.accent },
  boxError: { borderColor: C.accent, backgroundColor: C.accentSoft },
  input: { flex: 1, height: '100%', fontSize: 16, color: C.text },
  error: { fontSize: 12, fontWeight: '500', color: C.accent },
});
