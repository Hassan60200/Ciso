import { useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type TextInputInstance,
} from 'react-native';
import { Redirect, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AuthField } from '@/components/auth/auth-field';
import { CisoColors as C } from '@/constants/ciso';
import { useSession } from '@/state/session';
import { hasErrors, validateProfile, type ProfileValues } from '@/utils/auth';

/** Modifier mes infos : prénom, e-mail, téléphone. */
export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useSession();
  const [values, setValues] = useState<ProfileValues>({
    firstName: user?.firstName ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
  });
  const [submitted, setSubmitted] = useState(false);

  const emailRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);

  if (!user) return <Redirect href="/profile" />;

  const errors = submitted ? validateProfile(values) : {};

  const handleSave = () => {
    setSubmitted(true);
    if (hasErrors(validateProfile(values))) return;
    updateUser({
      firstName: values.firstName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
    });
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          style={styles.backButton}>
          <Ionicons name="chevron-back" size={20} color={C.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title} accessibilityRole="header">
          Mes infos
        </Text>

        <AuthField
          label="Prénom"
          icon="person-outline"
          value={values.firstName}
          onChangeText={(firstName) => setValues((v) => ({ ...v, firstName }))}
          error={errors.firstName}
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="next"
          onSubmitEditing={() => emailRef.current?.focus()}
          submitBehavior="submit"
        />
        <AuthField
          ref={emailRef}
          label="E-mail"
          icon="mail-outline"
          value={values.email}
          onChangeText={(email) => setValues((v) => ({ ...v, email }))}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => phoneRef.current?.focus()}
          submitBehavior="submit"
        />
        <AuthField
          ref={phoneRef}
          label="Téléphone (facultatif)"
          icon="call-outline"
          placeholder="06 12 34 56 78"
          value={values.phone}
          onChangeText={(phone) => setValues((v) => ({ ...v, phone }))}
          error={errors.phone}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          returnKeyType="done"
          onSubmitEditing={handleSave}
        />

        <Pressable
          onPress={handleSave}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}>
          <Text style={styles.ctaText}>Enregistrer</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  header: { paddingHorizontal: 20 },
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
  content: { padding: 20, gap: 16 },
  title: { fontSize: 30, fontWeight: '700', color: C.text },
  cta: {
    height: 52,
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: C.onAccent, fontSize: 16, fontWeight: '600' },
});
