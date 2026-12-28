import { GraduationCap } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signUp } from '../services/authService';
import { toFrenchAuthError } from '../utils/authErrors';
import '../styles/login.css';

export default function SignupPage() {
  const { session, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Saisissez une adresse e-mail valide.');
      return;
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (password !== confirmation) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setSubmitting(true);
    try {
      setEmailSent(await signUp(email.trim(), password));
    } catch (err) {
      setError(toFrenchAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login">
      <form className="card login__card" onSubmit={handleSubmit} noValidate>
        <div className="login__brand">
          <GraduationCap size={32} aria-hidden="true" />
          <h1>App Prof</h1>
        </div>
        <p className="muted">Créez votre compte enseignant.</p>

        {emailSent ? (
          <p className="alert alert--success" role="status">
            Si cette adresse n'a pas encore de compte, un e-mail de confirmation vient de lui être envoyé.
          </p>
        ) : (
          <>
            <label className="field">
              Adresse e-mail
              <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="field">
              Mot de passe
              <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="field">
              Confirmer le mot de passe
              <input type="password" autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
            </label>
            {error && <p className="alert alert--error" role="alert">{error}</p>}
            <button className="button" disabled={submitting}>
              {submitting ? 'Création...' : 'Créer mon compte'}
            </button>
          </>
        )}
        <Link className="login__link" to="/connexion">J'ai déjà un compte</Link>
      </form>
    </main>
  );
}
