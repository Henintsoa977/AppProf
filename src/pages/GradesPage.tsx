import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import DataState from '../components/DataState';
import FormModal, { type Field } from '../components/FormModal';
import GradeSheet from '../components/GradeSheet';
import Success from '../components/Success';
import { useCrud } from '../hooks/useCrud';
import { useData } from '../hooks/useData';
import {
  listChapters, listClasses, listEvaluations, listGrades, listStudents, listSubjects, remove, save,
} from '../services/db';
import type { Evaluation } from '../types/database';
import { classLabel, formatDate, parseNumber } from '../utils/format';

const loaders = {
  classes: listClasses, students: listStudents, subjects: listSubjects,
  chapters: listChapters, evaluations: listEvaluations, grades: listGrades,
};

export default function GradesPage() {
  const { data, error, reload } = useData(loaders);
  const { editing, setEditing, deleting, setDeleting, success, setSuccess } = useCrud<Evaluation>();
  const [selected, setSelected] = useState('');
  if (!data) return <DataState error={error} onRetry={reload} />;

  const evaluation = data.evaluations.find((e) => e.id === selected);
  const subjectName = (id: string) => data.subjects.find((s) => s.id === id)?.name ?? '-';
  const canCreate = data.classes.length > 0 && data.subjects.length > 0;

  // Classe et matière sont fixées à la création, pour ne pas fausser les notes saisies.
  const creationFields: Field[] = [
    { name: 'class_id', label: 'Classe', type: 'select', required: true, options: data.classes.map((c) => ({ value: c.id, label: classLabel(c) })) },
    { name: 'subject_id', label: 'Matière', type: 'select', required: true, options: data.subjects.map((s) => ({ value: s.id, label: s.name })) },
  ];
  const chapterOptions = data.chapters
    .filter((c) => editing === 'new' || c.subject_id === (editing as Evaluation | null)?.subject_id)
    .map((c) => ({ value: c.id, label: editing === 'new' ? `${subjectName(c.subject_id)} - ${c.title}` : c.title }));

  async function done(message: string) {
    setSuccess(message);
    await reload();
  }

  return (
    <>
      <div className="toolbar">
        <select aria-label="Évaluation" value={evaluation ? selected : ''} onChange={(e) => { setSelected(e.target.value); setSuccess(''); }}>
          <option value="">Choisir une évaluation...</option>
          {[...data.evaluations].reverse().map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} - {subjectName(e.subject_id)} - {classLabel(data.classes.find((c) => c.id === e.class_id))} - T{e.term} - {formatDate(e.evaluation_date)}
            </option>
          ))}
        </select>
        {evaluation && (
          <>
            <button className="icon-button" onClick={() => setEditing(evaluation)} aria-label="Modifier l'évaluation" title="Modifier l'évaluation"><Pencil aria-hidden="true" /></button>
            <button className="icon-button icon-button--danger" onClick={() => setDeleting(evaluation)} aria-label="Supprimer l'évaluation" title="Supprimer l'évaluation"><Trash2 aria-hidden="true" /></button>
          </>
        )}
        <button className="button toolbar__end" onClick={() => setEditing('new')} disabled={!canCreate}>
          <Plus size={18} aria-hidden="true" /> Nouvelle évaluation
        </button>
      </div>
      {!canCreate && <p className="card muted">Créez d'abord une classe et une matière.</p>}
      <Success text={success} />
      {evaluation && (
        <GradeSheet key={evaluation.id} evaluation={evaluation} students={data.students}
          grades={data.grades.filter((g) => g.evaluation_id === evaluation.id)} reload={reload} />
      )}

      {editing && (
        <FormModal
          title={editing === 'new' ? 'Nouvelle évaluation' : "Modifier l'évaluation"}
          fields={[
            { name: 'title', label: 'Titre', required: true },
            ...(editing === 'new' ? creationFields : []),
            { name: 'chapter_id', label: 'Chapitre (facultatif)', type: 'select', options: chapterOptions },
            { name: 'term', label: 'Trimestre', type: 'select', required: true, options: ['1', '2', '3'].map((t) => ({ value: t, label: `Trimestre ${t}` })) },
            { name: 'evaluation_date', label: 'Date', type: 'date', required: true },
            { name: 'max_score', label: 'Barème', type: 'number', required: true, max: 999 },
            { name: 'coefficient', label: 'Coefficient', type: 'number', required: true, max: 99 },
          ]}
          initial={
            editing === 'new'
              ? { term: '1', max_score: '20', coefficient: '1', evaluation_date: new Date().toLocaleDateString('en-CA') }
              : {
                  title: editing.title, chapter_id: editing.chapter_id ?? '', term: String(editing.term),
                  evaluation_date: editing.evaluation_date, max_score: String(editing.max_score), coefficient: String(editing.coefficient),
                }
          }
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            const values = {
              title: v.title,
              chapter_id: v.chapter_id || null,
              term: Number(v.term),
              evaluation_date: v.evaluation_date,
              max_score: parseNumber(v.max_score),
              coefficient: parseNumber(v.coefficient),
            };
            if (editing === 'new') {
              const chapter = data.chapters.find((c) => c.id === v.chapter_id);
              if (chapter && chapter.subject_id !== v.subject_id) {
                throw { code: 'local', message: 'Le chapitre choisi ne correspond pas à la matière.' };
              }
              await save('evaluations', { ...values, class_id: v.class_id, subject_id: v.subject_id });
            } else {
              await save('evaluations', values, editing.id);
            }
            await done('Évaluation enregistrée.');
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Supprimer l'évaluation « ${deleting.title} » et toutes ses notes ?`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove('evaluations', deleting.id);
            setSelected('');
            await done('Évaluation supprimée.');
          }}
        />
      )}
    </>
  );
}
