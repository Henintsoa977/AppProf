import { useState } from 'react';
import DataState from '../components/DataState';
import Score from '../components/Score';
import { useData } from '../hooks/useData';
import {
  listClasses, listGeneralAverages, listStudents, listSubjectAverages, listSubjects,
} from '../services/db';
import { classLabel, formatNumber, fullName } from '../utils/format';

const loaders = {
  classes: listClasses, students: listStudents, subjects: listSubjects,
  subjectAverages: listSubjectAverages, general: listGeneralAverages,
};

export default function ResultsPage() {
  const { data, error, reload } = useData(loaders);
  const [classChoice, setClassId] = useState('');
  const [term, setTerm] = useState(1);
  if (!data) return <DataState error={error} onRetry={reload} />;

  const classId = classChoice || data.classes[0]?.id;
  const general = data.general.filter((a) => a.class_id === classId && a.term === term);
  const subjectAverages = data.subjectAverages.filter((a) => a.class_id === classId && a.term === term);
  const subjects = data.subjects.filter((s) => subjectAverages.some((a) => a.subject_id === s.id));
  const averageOf = (studentId: string) => general.find((a) => a.student_id === studentId)?.average;
  const students = data.students
    .filter((s) => s.class_id === classId || averageOf(s.id) !== undefined)
    .sort((a, b) => (averageOf(b.id) ?? -1) - (averageOf(a.id) ?? -1));
  const rankOf = (value: number) => general.filter((a) => a.average > value).length + 1;
  const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

  return (
    <>
      <div className="toolbar">
        <select aria-label="Classe" value={classId ?? ''} onChange={(e) => setClassId(e.target.value)}>
          {data.classes.map((c) => <option key={c.id} value={c.id}>{classLabel(c)}</option>)}
        </select>
        <select aria-label="Trimestre" value={term} onChange={(e) => setTerm(Number(e.target.value))}>
          {[1, 2, 3].map((t) => <option key={t} value={t}>Trimestre {t}</option>)}
        </select>
      </div>
      {general.length > 0 && (
        <section className="card stack">
          <h2>Moyenne de la classe</h2>
          <Score value={mean(general.map((a) => a.average))} />
        </section>
      )}
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Rang</th><th>Élève</th>
              {subjects.map((s) => <th key={s.id}>{s.name} (coef. {formatNumber(s.coefficient)})</th>)}
              <th>Moyenne générale</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const average = averageOf(student.id);
              return (
                <tr key={student.id}>
                  <td>{average === undefined ? '-' : rankOf(average)}</td>
                  <td>{fullName(student)}</td>
                  {subjects.map((s) => {
                    const value = subjectAverages.find((a) => a.student_id === student.id && a.subject_id === s.id)?.average;
                    return <td key={s.id}>{value === undefined ? '-' : formatNumber(value)}</td>;
                  })}
                  <td>{average === undefined ? <span className="muted">Aucune note</span> : <Score value={average} />}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {students.length === 0 && <p className="muted">Aucun élève à afficher.</p>}
      </div>
    </>
  );
}
