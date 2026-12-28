const byCode: Record<string, string> = {
  '23505': 'Cet élément existe déjà (nom, matricule ou note en double).',
  '23503': "Action impossible : d'autres données dépendent de cet élément.",
  '23514': 'Valeur refusée par la base de données.',
  '42501': "Vous n'avez pas l'autorisation d'effectuer cette action.",
  '42P01': 'Table introuvable : exécutez supabase/schema.sql dans Supabase.',
  PGRST205: 'Table introuvable : exécutez supabase/schema.sql dans Supabase.',
};

export function toFrenchDbError(error: unknown): string {
  const { code, message = '' } = (error ?? {}) as { code?: string; message?: string };
  if (message === 'not_found') return "Cet élément n'existe plus. Actualisez la page.";
  if (code === 'local') return message;
  // Les messages des contrôles de schema.sql sont déjà en français.
  if (code === '23514' && /note|élève|barème/i.test(message) && !message.includes('constraint')) return message;
  if (code && byCode[code]) return byCode[code];
  if (message.includes('fetch')) return 'Impossible de joindre Supabase. Vérifiez votre connexion.';
  return 'Une erreur est survenue. Veuillez réessayer.';
}
