import { Download } from 'lucide-react';
import { useState } from 'react';
import { readSheet } from 'read-excel-file/browser';
import writeXlsxFile from 'write-excel-file/browser';
import { saveGrades } from '../services/db';
import type { Evaluation, Grade, Student } from '../types/database';
import { toFrenchDbError } from '../utils/dbErrors';
import { formatNumber } from '../utils/format';
import { checkImport, type ImportRow } from '../utils/importGrades';
import Modal from './Modal';

interface ImportModalProps {
  evaluation: Evaluation;
  students: Student[];
  grades: Grade[];
  onDone: (message: string) => Promise<void>;
  onClose: () => void;
}

export default function ImportModal({ evaluation, students, grades, onDone, onClose }: ImportModalProps) {
  const [rows, setRows] = useState<ImportRow[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const valid = rows?.filter((r) => r.errors.length === 0) ?? [];
  const invalid = (rows?.length ?? 0) - valid.length;
  const existing = (id?: string) => grades.find((g) => g.student_id === id);
  const replaced = valid.filter((r) => existing(r.studentId)).length;

  async function downloadTemplate() {
    const header = ['Matricule', 'Nom', 'Prénom', 'Note', 'Commentaire'].map((value) => ({ value, fontWeight: 'bold' as const }));
    const body = students.map((s) => [
      { value: s.student_number ?? '', type: String },
      { value: s.last_name, type: String },
      { value: s.first_name, type: String },
      null,
      null,
    ]);
    try {
      await writeXlsxFile([header, ...body]).toFile('modele-notes.xlsx');
    } catch {
      setError('Impossible de créer le modèle.');
    }
  }

  async function readFile(file: File | undefined) {
    if (!file) return;
    setError('');
    setRows(null);
    try {
      const result = checkImport(await readSheet(file), students, evaluation.max_score);
      if (result.length === 0) setError('Aucune note trouvée dans la première feuille.');
      else setRows(result);
    } catch (err) {
      setError(err instanceof Error && err.message.startsWith('Colonnes') ? err.message : 'Fichier illisible. Utilisez un classeur .xlsx.');
    }
  }

  async function importRows() {
    setBusy(true);
    try {
      await saveGrades(
        valid.map((r) => ({
          evaluation_id: evaluation.id,
          student_id: r.studentId!,
          score: r.score!,
          comment: r.comment ?? existing(r.studentId)?.comment ?? null,
        })),
      );
      await onDone(`${valid.length} note(s) importée(s).`);
      onClose();
    } catch (err) {
      setError(toFrenchDbError(err));
      setBusy(false);
    }
  }

  return (
    <Modal title="Importer depuis Excel" onClose={onClose}>
      <button className="button button--secondary" onClick={downloadTemplate}>
        <Download size={18} aria-hidden="true" /> Télécharger le modèle
      </button>
      <label className="field">
        Fichier .xlsx
        <input type="file" accept=".xlsx" onChange={(e) => readFile(e.target.files?.[0])} />
      </label>
      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {rows && (
        <>
          <p>{valid.length} ligne(s) valide(s), {invalid} en erreur, {replaced} note(s) existante(s) à remplacer.</p>
          <div className="table-wrap table-wrap--short">
            <table>
              <thead><tr><th>Ligne</th><th>Élève</th><th>Note</th><th>Contrôle</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.line}>
                    <td>{r.line}</td>
                    <td>{r.label}</td>
                    <td>{r.score === undefined ? '-' : formatNumber(r.score)}</td>
                    <td>
                      {r.errors.length === 0
                        ? <span className="badge">Valide</span>
                        : <span className="badge badge--error">{r.errors.join(' ')}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="actions actions--end">
            <button className="button button--secondary" onClick={onClose}>Annuler</button>
            <button className="button" onClick={importRows} disabled={busy || valid.length === 0}>
              {busy ? 'Importation...' : `Importer ${valid.length} note(s)`}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
