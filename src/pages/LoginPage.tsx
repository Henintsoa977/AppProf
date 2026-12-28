import { GraduationCap } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signIn } from '../services/authService';
import { toFrenchAuthError } from '../utils/authErrors';
import '../styles/login.css';

export default function LoginPage() {
  const { session, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session) {
    const from = (location.state as { from?: string } | null)?.from ?? '/';
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Saisissez une adresse e-mail valide.');
      return;
    }
    if (!password) {
      setError('Saisissez votre mot de passe.');
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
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
        <p className="muted">Connectez-vous à votre espace enseignant.</p>

        <label className="field">
          Adresse e-mail
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          Mot de passe
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>

        {error && <p className="alert alert--error" role="alert">{error}</p>}
        <button className="button" disabled={submitting}>
          {submitting ? 'Connexion...' : 'Se connecter'}
        </button>
        <Link className="login__link" to="/inscription">Créer un compte</Link>
      </form>
    </main>
  );
}
