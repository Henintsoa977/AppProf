import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import DataState from '../components/DataState';
import FormModal from '../components/FormModal';
import RowActions from '../components/RowActions';
import Success from '../components/Success';
import { useCrud } from '../hooks/useCrud';
import { useData } from '../hooks/useData';
import { listChapters, listSubjects, remove, save } from '../services/db';
import type { Subject } from '../types/database';
import { formatNumber, parseNumber } from '../utils/format';

const loaders = { subjects: listSubjects, chapters: listChapters };

export default function SubjectsPage() {
  const { data, error, reload } = useData(loaders);
  const { editing, setEditing, deleting, setDeleting, success, setSuccess } = useCrud<Subject>();
  if (!data) return <DataState error={error} onRetry={reload} />;

  async function done(message: string) {
    setSuccess(message);
    await reload();
  }

  return (
    <>
      <div className="toolbar">
        <button className="button toolbar__end" onClick={() => setEditing('new')}>
          <Plus size={18} aria-hidden="true" /> Nouvelle matière
        </button>
      </div>
      <Success text={success} />
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Matière</th><th>Coefficient</th><th>Chapitres</th><th /></tr></thead>
          <tbody>
            {data.subjects.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{formatNumber(s.coefficient)}</td>
                <td><Link to={`/chapitres?matiere=${s.id}`}>{data.chapters.filter((c) => c.subject_id === s.id).length}</Link></td>
                <td><RowActions label={s.name} onEdit={() => setEditing(s)} onDelete={() => setDeleting(s)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data.subjects.length === 0 && <p className="muted">Aucune matière pour le moment.</p>}
      </div>

      {editing && (
        <FormModal
          title={editing === 'new' ? 'Nouvelle matière' : 'Modifier la matière'}
          fields={[
            { name: 'name', label: 'Nom de la matière', required: true },
            { name: 'coefficient', label: 'Coefficient', type: 'number', required: true, max: 99 },
          ]}
          initial={editing === 'new' ? { coefficient: '1' } : { name: editing.name, coefficient: String(editing.coefficient) }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            await save('subjects', { name: v.name, coefficient: parseNumber(v.coefficient) }, editing === 'new' ? undefined : editing.id);
            await done('Matière enregistrée.');
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Supprimer la matière ${deleting.name} et ses chapitres ? Impossible si elle a des évaluations.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove('subjects', deleting.id);
            await done('Matière supprimée.');
          }}
        />
      )}
    </>
  );
}
