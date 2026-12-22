// Validation des formulaires de connexion et d'inscription (fonctions pures)

export type LoginValues = { email: string; password: string };

export type SignupValues = {
  firstName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(?:\+33|0)[1-9](?:[ .-]?\d{2}){4}$/;
export const PASSWORD_MIN_LENGTH = 8;

export function validateLogin(values: LoginValues): FieldErrors<LoginValues> {
  const errors: FieldErrors<LoginValues> = {};
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Adresse e-mail invalide';
  if (!values.password) errors.password = 'Entre ton mot de passe';
  return errors;
}

export function validateSignup(values: SignupValues): FieldErrors<SignupValues> {
  const errors: FieldErrors<SignupValues> = {};
  if (!values.firstName.trim()) errors.firstName = 'Entre ton prénom';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Adresse e-mail invalide';
  if (!PHONE_RE.test(values.phone.trim())) errors.phone = 'Numéro de téléphone invalide';
  if (values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Au moins ${PASSWORD_MIN_LENGTH} caractères`;
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas';
  }
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}

export type ProfileValues = { firstName: string; email: string; phone: string };

export function validateProfile(values: ProfileValues): FieldErrors<ProfileValues> {
  const errors: FieldErrors<ProfileValues> = {};
  if (!values.firstName.trim()) errors.firstName = 'Entre ton prénom';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Adresse e-mail invalide';
  // Le téléphone reste facultatif dans le profil
  if (values.phone.trim() && !PHONE_RE.test(values.phone.trim())) {
    errors.phone = 'Numéro de téléphone invalide';
  }
  return errors;
}
