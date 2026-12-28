import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import DataState from '../components/DataState';
import FormModal from '../components/FormModal';
import RowActions from '../components/RowActions';
import Success from '../components/Success';
import { useCrud } from '../hooks/useCrud';
import { useData } from '../hooks/useData';
import { listClasses, listStudents, remove, save } from '../services/db';
import type { Student } from '../types/database';
import { classLabel, fullName } from '../utils/format';

const loaders = { classes: listClasses, students: listStudents };

export default function StudentsPage() {
  const { data, error, reload } = useData(loaders);
  const { editing, setEditing, deleting, setDeleting, success, setSuccess } = useCrud<Student>();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const classId = params.get('classe') ?? '';
  if (!data) return <DataState error={error} onRetry={reload} />;

  const needle = search.trim().toLowerCase();
  const students = data.students.filter(
    (s) =>
      (!classId || s.class_id === classId) &&
      `${fullName(s)} ${s.student_number ?? ''}`.toLowerCase().includes(needle),
  );
  const classOptions = data.classes.map((c) => ({ value: c.id, label: classLabel(c) }));

  async function done(message: string) {
    setSuccess(message);
    await reload();
  }

  return (
    <>
      <div className="toolbar">
        <input type="search" placeholder="Rechercher un nom ou un matricule" aria-label="Rechercher" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filtrer par classe" value={classId} onChange={(e) => setParams(e.target.value ? { classe: e.target.value } : {})}>
          <option value="">Toutes les classes</option>
          {classOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button className="button toolbar__end" onClick={() => setEditing('new')} disabled={data.classes.length === 0}>
          <Plus size={18} aria-hidden="true" /> Nouvel élève
        </button>
      </div>
      {data.classes.length === 0 && <p className="card muted">Créez d'abord une classe dans « Mes classes ».</p>}
      <Success text={success} />

      <div className="card table-wrap">
        <table>
          <thead><tr><th>Matricule</th><th>Nom et prénom</th><th>Classe</th><th /></tr></thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.student_number ?? '-'}</td>
                <td><Link to={`/eleves/${s.id}`}>{fullName(s)}</Link></td>
                <td>{classLabel(data.classes.find((c) => c.id === s.class_id))}</td>
                <td><RowActions label={fullName(s)} onEdit={() => setEditing(s)} onDelete={() => setDeleting(s)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && <p className="muted">Aucun élève trouvé.</p>}
      </div>

      {editing && (
        <FormModal
          title={editing === 'new' ? 'Nouvel élève' : "Modifier l'élève"}
          fields={[
            { name: 'last_name', label: 'Nom', required: true },
            { name: 'first_name', label: 'Prénom' },
            { name: 'student_number', label: 'Matricule' },
            { name: 'birth_date', label: 'Date de naissance', type: 'date' },
            { name: 'class_id', label: 'Classe', type: 'select', required: true, options: classOptions },
          ]}
          initial={
            editing === 'new'
              ? { class_id: classId }
              : {
                  last_name: editing.last_name,
                  first_name: editing.first_name,
                  student_number: editing.student_number ?? '',
                  birth_date: editing.birth_date ?? '',
                  class_id: editing.class_id,
                }
          }
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            await save(
              'students',
              {
                last_name: v.last_name,
                first_name: v.first_name,
                class_id: v.class_id,
                student_number: v.student_number || null,
                birth_date: v.birth_date || null,
              },
              editing === 'new' ? undefined : editing.id,
            );
            await done('Élève enregistré.');
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Supprimer ${fullName(deleting)} ? Toutes ses notes seront aussi supprimées.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await remove('students', deleting.id);
            await done('Élève supprimé.');
          }}
        />
      )}
    </>
  );
}
