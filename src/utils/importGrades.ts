import type { Student } from '../types/database';
import { fullName, parseNumber } from './format';

export interface ImportRow {
  line: number;
  label: string;
  studentId?: string;
  score?: number;
  comment?: string;
  errors: string[];
}

const normalize = (value: unknown) =>
  String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Vérifie les lignes d'un classeur. Colonnes : Matricule, Nom, Prénom, Note, Commentaire. */
export function checkImport(rows: unknown[][], students: Student[], maxScore: number): ImportRow[] {
  const header = (rows[0] ?? []).map(normalize);
  const column = (name: string) => header.indexOf(name);
  const [numberCol, lastCol, firstCol, scoreCol, commentCol] =
    ['matricule', 'nom', 'prenom', 'note', 'commentaire'].map(column);
  if (scoreCol < 0 || (numberCol < 0 && lastCol < 0)) {
    throw new Error('Colonnes obligatoires absentes : « Note » et « Matricule » ou « Nom ».');
  }

  const seen = new Set<string>();
  return rows.slice(1).flatMap((row, index) => {
    const cell = (i: number) => (i < 0 ? '' : String(row[i] ?? '').trim());
    const rawScore = cell(scoreCol);
    if (rawScore === '') return []; // pas de note : ligne ignorée

    const number = cell(numberCol);
    const name = `${cell(lastCol)} ${cell(firstCol)}`.trim();
    const result: ImportRow = { line: index + 2, label: name || number, errors: [] };

    const matches = number
      ? students.filter((s) => normalize(s.student_number) === normalize(number))
      : students.filter((s) => normalize(fullName(s)) === normalize(name));
    if (matches.length === 0) result.errors.push('Élève introuvable dans cette classe.');
    else if (matches.length > 1) result.errors.push('Plusieurs élèves portent ce nom : ajoutez le matricule.');
    else {
      const [student] = matches;
      result.studentId = student.id;
      result.label = fullName(student);
      if (seen.has(student.id)) result.errors.push('Élève présent plusieurs fois dans le fichier.');
      seen.add(student.id);
    }

    const score = parseNumber(rawScore);
    if (Number.isNaN(score)) result.errors.push(`Note invalide : « ${rawScore} ».`);
    else if (score > maxScore) result.errors.push(`La note dépasse le barème (${maxScore}).`);
    else result.score = Math.round(score * 100) / 100;

    result.comment = cell(commentCol) || undefined;
    return [result];
  });
}
