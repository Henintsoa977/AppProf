import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import DataState from '../components/DataState';
import Score from '../components/Score';
import { useData } from '../hooks/useData';
import {
  listClasses, listEvaluations, listGeneralAverages, listGrades,
  listStudents, listSubjectAverages, listSubjects,
} from '../services/db';
import { classLabel, formatDate, formatNumber, fullName } from '../utils/format';

const loaders = {
  classes: listClasses, students: listStudents, subjects: listSubjects, evaluations: listEvaluations,
  grades: listGrades, subjectAverages: listSubjectAverages, general: listGeneralAverages,
};

export default function StudentPage() {
  const { id } = useParams();
  const { data, error, reload } = useData(loaders);
  if (!data) return <DataState error={error} onRetry={reload} />;

  const student = data.students.find((s) => s.id === id);
  if (!student) return <p className="card muted">Élève introuvable.</p>;

  const general = data.general.filter((a) => a.student_id === id);
  const grades = data.grades.filter((g) => g.student_id === id);
  const subjectName = (subjectId: string) => data.subjects.find((s) => s.id === subjectId)?.name ?? '-';

  return (
    <>
      <Link to="/eleves" className="back"><ArrowLeft size={18} aria-hidden="true" /> Retour aux élèves</Link>
      <section className="card stack">
        <h2>{fullName(student)}</h2>
        <p>Classe : {classLabel(data.classes.find((c) => c.id === student.class_id))}</p>
        <p>Matricule : {student.student_number ?? '-'}</p>
        <p>Date de naissance : {student.birth_date ? formatDate(student.birth_date) : '-'}</p>
      </section>

      <div className="grid">
        {general.map((g) => (
          <section className="card stack" key={`${g.class_id}-${g.term}`}>
            <h2>Trimestre {g.term}</h2>
            <p className="muted">{classLabel(data.classes.find((c) => c.id === g.class_id))}</p>
            <Score value={g.average} />
            {data.subjectAverages
              .filter((a) => a.student_id === id && a.term === g.term && a.class_id === g.class_id)
              .map((a) => <p key={a.subject_id}>{subjectName(a.subject_id)} : {formatNumber(a.average)}</p>)}
          </section>
        ))}
      </div>

      <div className="card table-wrap">
        <h2>Notes</h2>
        <table>
          <thead><tr><th>Évaluation</th><th>Matière</th><th>Date</th><th>Note</th></tr></thead>
          <tbody>
            {grades.map((g) => {
              const ev = data.evaluations.find((e) => e.id === g.evaluation_id);
              return ev && (
                <tr key={g.id}>
                  <td>{ev.title}</td>
                  <td>{subjectName(ev.subject_id)}</td>
                  <td>{formatDate(ev.evaluation_date)}</td>
                  <td>{formatNumber(g.score)} / {formatNumber(ev.max_score)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {grades.length === 0 && <p className="muted">Aucune note enregistrée.</p>}
      </div>
    </>
  );
}
