import { LoaderCircle } from 'lucide-react';

export default function DataState({ error, onRetry }: { error: string; onRetry: () => void }) {
  if (error) {
    return (
      <div className="card empty">
        <p className="alert alert--error" role="alert">{error}</p>
        <button className="button" onClick={onRetry}>Réessayer</button>
      </div>
    );
  }
  return (
    <div className="card empty" role="status">
      <LoaderCircle className="spin" aria-hidden="true" />
      <span>Chargement...</span>
    </div>
  );
}
