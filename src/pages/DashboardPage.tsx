import { BookOpen, ListTree, School, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import DataState from '../components/DataState';
import Score from '../components/Score';
import { useData } from '../hooks/useData';
import {
  listChapters, listClasses, listEvaluations, listGeneralAverages, listGrades, listStudents, listSubjects,
} from '../services/db';
import { classLabel, formatNumber, fullName } from '../utils/format';

const loaders = {
  classes: listClasses, students: listStudents, subjects: listSubjects, chapters: listChapters,
  evaluations: listEvaluations, grades: listGrades, general: listGeneralAverages,
};

export default function DashboardPage() {
  const { data, error, reload } = useData(loaders);
  if (!data) return <DataState error={error} onRetry={reload} />;

  const cards = [
    { label: 'Élèves', value: data.students.length, to: '/eleves', icon: Users },
    { label: 'Classes', value: data.classes.length, to: '/classes', icon: School },
    { label: 'Matières', value: data.subjects.length, to: '/matieres', icon: BookOpen },
    { label: 'Chapitres', value: data.chapters.length, to: '/chapitres', icon: ListTree },
  ];
  const latest = data.grades.slice(-8).reverse();
  const passed = data.general.filter((a) => a.average >= 10).length;

  // Pour chaque classe, on retient le trimestre noté le plus récent.
  const overview = data.classes.flatMap((c) => {
    const rows = data.general.filter((a) => a.class_id === c.id);
    if (rows.length === 0) return [];
    const term = Math.max(...rows.map((a) => a.term));
    const current = rows.filter((a) => a.term === term);
    return [{ c, term, average: current.reduce((sum, a) => sum + a.average, 0) / current.length }];
  });

  return (
    <>
      <div className="grid">
        {cards.map(({ label, value, to, icon: Icon }) => (
          <Link className="card stat" to={to} key={label}>
            <Icon aria-hidden="true" />
            <strong>{value}</strong>
            <span className="muted">{label}</span>
          </Link>
        ))}
      </div>

      <section className="card stack">
        <h2>Statistiques générales</h2>
        <p>{data.evaluations.length} évaluation(s), {data.grades.length} note(s) saisie(s).</p>
        <p>
          {data.general.length
            ? `${Math.round((passed / data.general.length) * 100)} % des moyennes trimestrielles sont supérieures ou égales à 10.`
            : "Aucune moyenne pour l'instant."}
        </p>
      </section>

      <div className="grid grid--wide">
        <section className="card stack">
          <h2>Aperçu des moyennes</h2>
          {overview.map(({ c, term, average }) => (
            <div key={c.id}>
              <p>{classLabel(c)} - trimestre {term}</p>
              <Score value={average} />
            </div>
          ))}
          {overview.length === 0 && <p className="muted">Saisissez des notes pour voir les moyennes.</p>}
        </section>
        <section className="card stack">
          <h2>Dernières notes enregistrées</h2>
          {latest.map((g) => {
            const student = data.students.find((s) => s.id === g.student_id);
            const ev = data.evaluations.find((e) => e.id === g.evaluation_id);
            return student && ev && (
              <div className="row" key={g.id}>
                <span>{fullName(student)} - {ev.title}</span>
                <strong className="row__end">{formatNumber(g.score)} / {formatNumber(ev.max_score)}</strong>
              </div>
            );
          })}
          {latest.length === 0 && <p className="muted">Aucune note.</p>}
        </section>
      </div>
    </>
  );
}
