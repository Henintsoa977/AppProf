import { useState } from 'react';
import { toFrenchDbError } from '../utils/dbErrors';
import Modal from './Modal';

interface ConfirmDialogProps {
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export default function ConfirmDialog({ message, confirmLabel = 'Supprimer', onConfirm, onClose }: ConfirmDialogProps) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(toFrenchDbError(err));
      setBusy(false);
    }
  }

  return (
    <Modal title="Confirmation" onClose={onClose}>
      <p>{message}</p>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      <div className="actions actions--end">
        <button className="button button--secondary" onClick={onClose}>Annuler</button>
        <button className="button button--danger" onClick={confirm} disabled={busy}>
          {busy ? 'Traitement...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
