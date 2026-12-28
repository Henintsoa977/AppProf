import { Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import DataState from '../components/DataState';
import FormModal from '../components/FormModal';
import RowActions from '../components/RowActions';
import Success from '../components/Success';
import { useCrud } from '../hooks/useCrud';
import { useData } from '../hooks/useData';
import { listChapters, listSubjects, remove, save } from '../services/db';
import type { Chapter } from '../types/database';

const loaders = { subjects: listSubjects, chapters: listChapters };

export default function ChaptersPage() {
  const { data, error, reload } = useData(loaders);
  const { editing, setEditing, deleting, setDeleting, success, setSuccess } = useCrud<Chapter>();
  const [params, setParams] = useSearchParams();
  const subjectId = params.get('matiere') ?? '';
  if (!data) return <DataState error={error} onRetry={reload} />;

  const options = data.subjects.map((s) => ({ value: s.id, label: s.name }));
  const shown = data.subjects.filter((s) => !subjectId || s.id === subjectId);

  async function done(message: string) {
    setSuccess(message);
    await reload();
  }

  return (
    <>
      <div className="toolbar">
        <select aria-label="Filtrer par matière" value={subjectId} onChange={(e) => setParams(e.target.value ? { matiere: e.target.value } : {})}>
          <option value="">Toutes les matières</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button className="button toolbar__end" onClick={() => setEditing('new')} disabled={options.length === 0}>
          <Plus size={18} aria-hidden="true" /> Nouveau chapitre
        </button>
      </div>
      {options.length === 0 && <p className="card muted">Créez d'abord une matière dans « Mes matières ».</p>}
      <Success text={success} />
      {shown.map((subject) => {
        const chapters = data.chapters.filter((c) => c.subject_id === subject.id);
        return (
          <section className="card stack" key={subject.id}>
            <h2>{subject.name}</h2>
            {chapters.map((c) => (
              <div className="row" key={c.id}>
                <span className="badge">{c.position}</span>
                <span>{c.title}</span>
                <RowActions label={c.title} onEdit={() => setEditing(c)} onDelete={() => setDeleting(c)} />
              </div>
            ))}
            {chapters.length === 0 && <p className="muted">Aucun chapitre.</p>}
          </section>
        );
      })}

      {editing && (
        <FormModal
          title={editing === 'new' ? 'Nouveau chapitre' : 'Modifier le chapitre'}
          fields={[
            // La matière n'est plus modifiable : des évaluations peuvent être liées au chapitre.
            ...(editing === 'new' ? [{ name: 'subject_id', label: 'Matière', type: 'select' as const, required: true, options }] : []),
            { name: 'title', label: 'Titre', required: true },
            { name: 'position', label: 'Numéro du chapitre', type: 'number', required: true, max: 999, pattern: /^\d+$/, patternMessage: 'Le numéro doit être un entier.' },
          ]}
          initial={editing === 'new' ? { subject_id: subjectId, position: '1' } : { title: editing.title, position: String(editing.position) }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            const values = { title: v.title, position: Number(v.position) };
            if (editing === 'new') await save('chapters', { ...values, subject_id: v.subject_id });
            else await save('chapters', values, editing.id);
            await done('Chapitre enregistré.');
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Supprimer le chapitre « ${deleting.title} » ?`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove('chapters', deleting.id);
            await done('Chapitre supprimé.');
          }}
        />
      )}
    </>
  );
}
