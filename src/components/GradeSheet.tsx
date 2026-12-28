import { Upload } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { remove, saveGrades, type GradeInput } from '../services/db';
import type { Evaluation, Grade, Student } from '../types/database';
import { toFrenchDbError } from '../utils/dbErrors';
import { formatNumber, fullName, parseNumber } from '../utils/format';
import ConfirmDialog from './ConfirmDialog';
import ImportModal from './ImportModal';
import RowActions from './RowActions';
import Success from './Success';

interface GradeSheetProps {
  evaluation: Evaluation;
  students: Student[];
  grades: Grade[];
  reload: () => Promise<void>;
}

interface Draft { score?: string; comment?: string }

export default function GradeSheet({ evaluation, students, grades, reload }: GradeSheetProps) {
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [deleting, setDeleting] = useState<{ grade: Grade; name: string } | null>(null);

  const gradeOf = (studentId: string) => grades.find((g) => g.student_id === studentId);
  const inClass = students.filter((s) => s.class_id === evaluation.class_id);
  // Elèves ayant changé de classe mais conservant une note : affichés en lecture seule.
  const moved = students.filter((s) => s.class_id !== evaluation.class_id && gradeOf(s.id));

  const edit = (studentId: string, draft: Draft) => {
    setSuccess('');
    setDrafts((all) => ({ ...all, [studentId]: { ...all[studentId], ...draft } }));
  };

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    const changes: GradeInput[] = [];
    for (const [studentId, draft] of Object.entries(drafts)) {
      const student = inClass.find((s) => s.id === studentId);
      if (!student) continue;
      const grade = gradeOf(studentId);
      const text = draft.score ?? (grade ? String(grade.score) : '');
      if (text.trim() === '') {
        if (!grade && !draft.comment?.trim()) continue;
        setError(`${fullName(student)} : saisissez une note (la corbeille supprime une note existante).`);
        return;
      }
      const score = parseNumber(text);
      if (Number.isNaN(score) || score > evaluation.max_score) {
        setError(`${fullName(student)} : la note doit être comprise entre 0 et ${evaluation.max_score}.`);
        return;
      }
      changes.push({
        evaluation_id: evaluation.id,
        student_id: studentId,
        score,
        comment: (draft.comment ?? grade?.comment ?? '').trim() || null,
      });
    }
    if (changes.length === 0) {
      setError('Aucune modification à enregistrer.');
      return;
    }
    setSaving(true);
    try {
      await saveGrades(changes);
      await reload();
      setDrafts({});
      setSuccess(`${changes.length} note(s) enregistrée(s).`);
    } catch (err) {
      setError(toFrenchDbError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card stack">
      <div className="toolbar">
        <h2>{evaluation.title} - sur {formatNumber(evaluation.max_score)}</h2>
        <button className="button button--secondary toolbar__end" onClick={() => setImporting(true)} disabled={inClass.length === 0}>
          <Upload size={18} aria-hidden="true" /> Importer Excel
        </button>
      </div>
      <Success text={success} />
      <form onSubmit={handleSubmit} noValidate>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Élève</th><th>Note</th><th>Commentaire</th><th /></tr></thead>
            <tbody>
              {[...inClass, ...moved].map((s) => {
                const grade = gradeOf(s.id);
                const readOnly = s.class_id !== evaluation.class_id;
                return (
                  <tr key={s.id}>
                    <td>{fullName(s)} {readOnly && <span className="badge">A changé de classe</span>}</td>
                    <td>
                      <input className="input--score" inputMode="decimal" disabled={readOnly} aria-label={`Note de ${fullName(s)}`}
                        value={drafts[s.id]?.score ?? (grade ? String(grade.score) : '')}
                        onChange={(e) => edit(s.id, { score: e.target.value })} />
                    </td>
                    <td>
                      <input disabled={readOnly} aria-label={`Commentaire pour ${fullName(s)}`}
                        value={drafts[s.id]?.comment ?? grade?.comment ?? ''}
                        onChange={(e) => edit(s.id, { comment: e.target.value })} />
                    </td>
                    <td>{grade && <RowActions label={`la note de ${fullName(s)}`} onDelete={() => setDeleting({ grade, name: fullName(s) })} />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {inClass.length === 0 && <p className="muted">Aucun élève dans cette classe.</p>}
        {error && <p className="alert alert--error" role="alert">{error}</p>}
        <div className="actions actions--end">
          <button className="button" disabled={saving || inClass.length === 0}>
            {saving ? 'Enregistrement...' : 'Enregistrer les notes'}
          </button>
        </div>
      </form>

      {importing && (
        <ImportModal evaluation={evaluation} students={inClass} grades={grades} onClose={() => setImporting(false)}
          onDone={async (message) => { setDrafts({}); await reload(); setSuccess(message); }} />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Supprimer la note de ${deleting.name} ?`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove('grades', deleting.grade.id);
            setDrafts((all) => {
              const next = { ...all };
              delete next[deleting.grade.student_id];
              return next;
            });
            await reload();
            setSuccess('Note supprimée.');
          }}
        />
      )}
    </section>
  );
}
