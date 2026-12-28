import { Pencil, Trash2 } from 'lucide-react';

interface RowActionsProps {
  label: string;
  onEdit?: () => void;
  onDelete: () => void;
}

export default function RowActions({ label, onEdit, onDelete }: RowActionsProps) {
  return (
    <div className="actions actions--end">
      {onEdit && (
        <button className="icon-button" onClick={onEdit} aria-label={`Modifier ${label}`} title="Modifier">
          <Pencil size={18} aria-hidden="true" />
        </button>
      )}
      <button className="icon-button icon-button--danger" onClick={onDelete} aria-label={`Supprimer ${label}`} title="Supprimer">
        <Trash2 size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
