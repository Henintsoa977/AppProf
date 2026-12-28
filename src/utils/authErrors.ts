import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

const messages: Record<string, string> = {
  invalid_credentials: 'Adresse e-mail ou mot de passe incorrect.',
  email_not_confirmed: "Votre adresse e-mail n'est pas encore confirmée.",
  user_already_exists: 'Un compte existe déjà avec cette adresse e-mail.',
  signup_disabled: 'Les inscriptions sont désactivées.',
  email_address_invalid: "Cette adresse e-mail n'est pas acceptée.",
  email_address_not_authorized: "L'envoi d'e-mails à cette adresse n'est pas autorisé.",
  over_email_send_rate_limit: "Trop d'e-mails envoyés. Patientez avant de réessayer.",
  user_banned: 'Ce compte est suspendu.',
  over_request_rate_limit: 'Trop de tentatives. Patientez quelques minutes.',
  weak_password: 'Ce mot de passe est trop faible.',
  same_password: "Le nouveau mot de passe doit être différent de l'ancien.",
  reauthentication_needed: 'Déconnectez-vous puis reconnectez-vous avant de réessayer.',
};

export function toFrenchAuthError(error: unknown): string {
  if (isAuthRetryableFetchError(error)) {
    return 'Connexion au serveur impossible. Vérifiez votre accès à Internet.';
  }
  if (isAuthError(error) && error.code && messages[error.code]) {
    return messages[error.code];
  }
  return 'Une erreur est survenue. Veuillez réessayer.';
}
