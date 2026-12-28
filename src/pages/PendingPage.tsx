import { Database } from 'lucide-react';

// Page provisoire, à remplacer dès que le schéma Supabase sera connu.
export default function PendingPage() {
  return (
    <section className="card empty">
      <Database size={32} aria-hidden="true" />
      <h2>Rubrique en préparation</h2>
      <p className="muted">Elle sera reliée à votre base de données à une prochaine étape.</p>
    </section>
  );
}
