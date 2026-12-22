import { useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  type TextInputInstance,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { CisoColors as C } from '@/constants/ciso';
import { AuthField } from '@/components/auth/auth-field';
import { AuthModeSwitch, type AuthMode } from '@/components/auth/auth-mode-switch';
import { signIn, signInWithGoogle, signUp, useAuthAction } from '@/hooks/use-auth';
import { useSalon } from '@/state/salon';
import { useSession, type User } from '@/state/session';
import {
  hasErrors,
  validateLogin,
  validateSignup,
  PASSWORD_MIN_LENGTH,
  type LoginValues,
  type SignupValues,
} from '@/utils/auth';

const EMPTY_LOGIN: LoginValues = { email: '', password: '' };
const EMPTY_SIGNUP: SignupValues = {
  firstName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
};

type AuthScreenProps = {
  /** Remplace le texte sous le titre (ex. : pourquoi on demande de se connecter). */
  subtitle?: string;
  /** Affiche un bouton de fermeture (quand l'écran est ouvert en modale). */
  onClose?: () => void;
};

/** Connexion / inscription. Affiché dans l'onglet Profil, ou en modale avant de réserver. */
export function AuthScreen({ subtitle, onClose }: AuthScreenProps = {}) {
  const insets = useSafeAreaInsets();
  const session = useSession();
  const { info } = useSalon();

  // Après connexion : le gérant arrive directement dans l'espace salon
  const enter = (user: User) => {
    session.signIn(user);
    if (user.role === 'admin') router.replace('/admin');
  };
  const [mode, setMode] = useState<AuthMode>('login');
  const [login, setLogin] = useState(EMPTY_LOGIN);
  const [signup, setSignup] = useState(EMPTY_SIGNUP);
  // Les erreurs ne s'affichent qu'après une première tentative d'envoi
  const [submitted, setSubmitted] = useState(false);

  const form = useAuthAction();
  const google = useAuthAction();
  const busy = form.status === 'pending' || google.status === 'pending';

  const loginErrors = submitted ? validateLogin(login) : {};
  const signupErrors = submitted ? validateSignup(signup) : {};

  const switchMode = (next: AuthMode) => {
    if (next === mode) return;
    setMode(next);
    setSubmitted(false);
    form.reset();
    google.reset();
  };

  const handleSubmit = () => {
    setSubmitted(true);
    if (mode === 'login') {
      if (hasErrors(validateLogin(login))) return;
      form.run(async () => enter(await signIn(login)));
    } else {
      if (hasErrors(validateSignup(signup))) return;
      form.run(async () => enter(await signUp(signup)));
    }
  };

  const handleGoogle = () => {
    form.reset();
    google.run(signInWithGoogle);
  };

  // Passage d'un champ au suivant avec la touche « Suivant » du clavier
  const passwordRef = useRef<TextInputInstance>(null);
  const signupEmailRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);
  const signupPasswordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const isLogin = mode === 'login';
  const errorMessage = form.error ?? google.error;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {onClose && (
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            style={styles.close}>
            <Ionicons name="close" size={20} color={C.text} />
          </Pressable>
        )}

        {/* En-tête */}
        <View style={styles.header}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>C</Text>
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {isLogin ? 'Content de te revoir' : 'Crée ton compte'}
          </Text>
          <Text style={styles.subtitle}>
            {subtitle ??
              (isLogin
                ? `Connecte-toi pour gérer tes rendez-vous chez ${info.name}.`
                : 'Réserve plus vite et retrouve ton historique de rendez-vous.')}
          </Text>
        </View>

        <AuthModeSwitch mode={mode} onChange={switchMode} />

        {/* Formulaire : on change de clé pour rejouer l'animation à chaque bascule */}
        <Animated.View key={mode} entering={FadeInDown.duration(250)} style={styles.form}>
          {isLogin ? (
            <>
              <AuthField
                label="E-mail"
                icon="mail-outline"
                placeholder="toi@exemple.fr"
                value={login.email}
                onChangeText={(email) => setLogin((v) => ({ ...v, email }))}
                error={loginErrors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                submitBehavior="submit"
              />
              <AuthField
                ref={passwordRef}
                label="Mot de passe"
                icon="lock-closed-outline"
                placeholder="Ton mot de passe"
                password
                value={login.password}
                onChangeText={(password) => setLogin((v) => ({ ...v, password }))}
                error={loginErrors.password}
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
              />
              <Pressable
                style={styles.forgot}
                hitSlop={10}
                accessibilityRole="link"
                onPress={() =>
                  Alert.alert('Mot de passe oublié', 'Cette fonctionnalité arrive bientôt.')
                }>
                <Text style={styles.link}>Mot de passe oublié ?</Text>
              </Pressable>
            </>
          ) : (
            <>
              <AuthField
                label="Prénom"
                icon="person-outline"
                placeholder="Ton prénom"
                value={signup.firstName}
                onChangeText={(firstName) => setSignup((v) => ({ ...v, firstName }))}
                error={signupErrors.firstName}
                autoCapitalize="words"
                autoComplete="given-name"
                textContentType="givenName"
                returnKeyType="next"
                onSubmitEditing={() => signupEmailRef.current?.focus()}
                submitBehavior="submit"
              />
              <AuthField
                ref={signupEmailRef}
                label="E-mail"
                icon="mail-outline"
                placeholder="toi@exemple.fr"
                value={signup.email}
                onChangeText={(email) => setSignup((v) => ({ ...v, email }))}
                error={signupErrors.email}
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
                label="Téléphone"
                icon="call-outline"
                placeholder="06 12 34 56 78"
                value={signup.phone}
                onChangeText={(phone) => setSignup((v) => ({ ...v, phone }))}
                error={signupErrors.phone}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                returnKeyType="next"
                onSubmitEditing={() => signupPasswordRef.current?.focus()}
                submitBehavior="submit"
              />
              <AuthField
                ref={signupPasswordRef}
                label="Mot de passe"
                icon="lock-closed-outline"
                placeholder={`${PASSWORD_MIN_LENGTH} caractères minimum`}
                password
                value={signup.password}
                onChangeText={(password) => setSignup((v) => ({ ...v, password }))}
                error={signupErrors.password}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
                onSubmitEditing={() => confirmRef.current?.focus()}
                submitBehavior="submit"
              />
              <AuthField
                ref={confirmRef}
                label="Confirme le mot de passe"
                icon="shield-checkmark-outline"
                placeholder="Le même mot de passe"
                password
                value={signup.confirmPassword}
                onChangeText={(confirmPassword) => setSignup((v) => ({ ...v, confirmPassword }))}
                error={signupErrors.confirmPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
              />
            </>
          )}
        </Animated.View>

        {/* Messages */}
        {!!errorMessage && (
          <Animated.View entering={FadeIn} style={[styles.banner, styles.bannerError]}>
            <Ionicons name="alert-circle" size={20} color={C.accent} />
            <Text style={styles.bannerText} accessibilityLiveRegion="polite">
              {errorMessage}
            </Text>
          </Animated.View>
        )}

        {/* Bouton principal */}
        <Pressable
          onPress={handleSubmit}
          disabled={busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy, busy: form.status === 'pending' }}
          style={({ pressed }) => [styles.cta, (pressed || busy) && styles.pressed]}>
          {form.status === 'pending' ? (
            <ActivityIndicator color={C.onAccent} />
          ) : (
            <Text style={styles.ctaText}>{isLogin ? 'Se connecter' : 'Créer mon compte'}</Text>
          )}
        </Pressable>

        <View style={styles.switchRow}>
          <Text style={styles.muted}>
            {isLogin ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
          </Text>
          <Pressable
            hitSlop={10}
            accessibilityRole="button"
            onPress={() => switchMode(isLogin ? 'signup' : 'login')}>
            <Text style={styles.link}>{isLogin ? "S'inscrire" : 'Se connecter'}</Text>
          </Pressable>
        </View>

        {/* Séparateur */}
        <View style={styles.divider} accessible={false}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ou</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google */}
        <Pressable
          onPress={handleGoogle}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel="Continuer avec Google"
          accessibilityState={{ disabled: busy, busy: google.status === 'pending' }}
          style={({ pressed }) => [styles.google, (pressed || busy) && styles.pressed]}>
          {google.status === 'pending' ? (
            <ActivityIndicator color={C.text} />
          ) : (
            <>
              <Ionicons name="logo-google" size={20} color={C.text} />
              <Text style={styles.googleText}>Continuer avec Google</Text>
            </>
          )}
        </Pressable>

        {!isLogin && (
          <Text style={styles.legal}>
            En créant un compte, tu acceptes les conditions d’utilisation et la politique de
            confidentialité de {info.name}.
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: 20, gap: 20, width: '100%', maxWidth: 480, alignSelf: 'center' },

  close: {
    alignSelf: 'flex-end',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -12,
  },

  // En-tête
  header: { alignItems: 'center', gap: 8, marginBottom: 4 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  logoText: { color: C.onAccent, fontSize: 30, fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '700', color: C.text, textAlign: 'center' },
  subtitle: { fontSize: 15, color: C.textMuted, textAlign: 'center', lineHeight: 21 },

  // Formulaire
  form: { gap: 16 },
  forgot: { alignSelf: 'flex-end', marginTop: -6 },
  link: { fontSize: 14, fontWeight: '600', color: C.accent },
  muted: { fontSize: 14, color: C.textMuted },

  // Messages
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  bannerSuccess: { backgroundColor: C.surface, borderColor: C.border },
  bannerError: { backgroundColor: C.accentSoft, borderColor: C.accentSoft },
  bannerText: { flex: 1, fontSize: 14, fontWeight: '500', color: C.text },

  // Boutons
  cta: {
    height: 54,
    borderRadius: 14,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: C.onAccent, fontSize: 16, fontWeight: '600' },
  pressed: { opacity: 0.7 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: C.border },
  dividerText: { fontSize: 13, color: C.textMuted },

  google: {
    flexDirection: 'row',
    gap: 10,
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleText: { fontSize: 16, fontWeight: '600', color: C.text },

  legal: { fontSize: 12, color: C.textMuted, textAlign: 'center', lineHeight: 18 },
});
