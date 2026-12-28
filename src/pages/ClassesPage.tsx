import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import DataState from '../components/DataState';
import FormModal from '../components/FormModal';
import RowActions from '../components/RowActions';
import Success from '../components/Success';
import { useCrud } from '../hooks/useCrud';
import { useData } from '../hooks/useData';
import { listClasses, listStudents, remove, save } from '../services/db';
import type { SchoolClass } from '../types/database';
import { classLabel } from '../utils/format';

const loaders = { classes: listClasses, students: listStudents };

export default function ClassesPage() {
  const { data, error, reload } = useData(loaders);
  const { editing, setEditing, deleting, setDeleting, success, setSuccess } = useCrud<SchoolClass>();
  if (!data) return <DataState error={error} onRetry={reload} />;

  const year = new Date().getFullYear();
  const defaultYear = new Date().getMonth() >= 7 ? `${year}-${year + 1}` : `${year - 1}-${year}`;

  async function done(message: string) {
    setSuccess(message);
    await reload();
  }

  return (
    <>
      <div className="toolbar">
        <button className="button toolbar__end" onClick={() => setEditing('new')}>
          <Plus size={18} aria-hidden="true" /> Nouvelle classe
        </button>
      </div>
      <Success text={success} />
      {data.classes.length === 0 && <p className="card muted">Aucune classe pour le moment.</p>}
      <div className="grid">
        {data.classes.map((c) => {
          const count = data.students.filter((s) => s.class_id === c.id).length;
          return (
            <article className="card stack" key={c.id}>
              <h2>{c.name}</h2>
              <span className="badge">{c.school_year}</span>
              <Link to={`/eleves?classe=${c.id}`}>{count} élève{count > 1 ? 's' : ''} - voir la liste</Link>
              <RowActions label={c.name} onEdit={() => setEditing(c)} onDelete={() => setDeleting(c)} />
            </article>
          );
        })}
      </div>

      {editing && (
        <FormModal
          title={editing === 'new' ? 'Nouvelle classe' : 'Modifier la classe'}
          fields={[
            { name: 'name', label: 'Nom de la classe', required: true },
            { name: 'school_year', label: 'Année scolaire', required: true, pattern: /^\d{4}-\d{4}$/, patternMessage: "L'année doit avoir le format 2026-2027." },
          ]}
          initial={editing === 'new' ? { school_year: defaultYear } : { name: editing.name, school_year: editing.school_year }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            await save('classes', { name: v.name, school_year: v.school_year }, editing === 'new' ? undefined : editing.id);
            await done('Classe enregistrée.');
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Supprimer la classe ${classLabel(deleting)} ? Elle doit être vide (ni élève ni évaluation).`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove('classes', deleting.id);
            await done('Classe supprimée.');
          }}
        />
      )}
    </>
  );
}
