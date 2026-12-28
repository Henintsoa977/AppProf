import { useState, type FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import { updatePassword } from '../services/authService';
import { toFrenchAuthError } from '../utils/authErrors';

export default function SettingsPage() {
  const { session } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFeedback(null);
    if (password.length < 8) {
      setFeedback({ type: 'error', text: 'Le mot de passe doit contenir au moins 8 caractères.' });
      return;
    }
    if (password !== confirmation) {
      setFeedback({ type: 'error', text: 'Les deux mots de passe ne correspondent pas.' });
      return;
    }
    setSaving(true);
    try {
      await updatePassword(password);
      setPassword('');
      setConfirmation('');
      setFeedback({ type: 'success', text: 'Mot de passe mis à jour.' });
    } catch (err) {
      setFeedback({ type: 'error', text: toFrenchAuthError(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>Mon compte</h2>
      <p className="muted">{session?.user.email}</p>
      <label className="field">
        Nouveau mot de passe
        <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label className="field">
        Confirmer le mot de passe
        <input type="password" autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
      </label>
      {feedback && (
        <p className={`alert alert--${feedback.type}`} role="status">{feedback.text}</p>
      )}
      <button className="button" disabled={saving}>
        {saving ? 'Enregistrement...' : 'Changer le mot de passe'}
      </button>
    </form>
  );
}
