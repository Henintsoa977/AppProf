import { supabase } from '../lib/supabase';
import type { GeneralAverage, Grade, SubjectAverage, Tables } from '../types/database';

const PAGE = 1000; // limite de lignes par requête Supabase

async function fetchAll<T>(source: string, order: string[]): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    let query = supabase.from(source).select('*');
    for (const column of order) query = query.order(column);
    const { data, error } = await query.range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data as T[]));
    if (data.length < PAGE) return rows;
  }
}

export const listClasses = () => fetchAll<Tables['classes']>('classes', ['school_year', 'name', 'id']);
export const listStudents = () => fetchAll<Tables['students']>('students', ['last_name', 'first_name', 'id']);
export const listSubjects = () => fetchAll<Tables['subjects']>('subjects', ['name', 'id']);
export const listChapters = () => fetchAll<Tables['chapters']>('chapters', ['position', 'title', 'id']);
export const listEvaluations = () => fetchAll<Tables['evaluations']>('evaluations', ['evaluation_date', 'id']);
export const listGrades = () => fetchAll<Grade>('grades', ['created_at', 'id']);
export const listSubjectAverages = () =>
  fetchAll<SubjectAverage>('student_subject_averages', ['student_id', 'class_id', 'term', 'subject_id']);
export const listGeneralAverages = () =>
  fetchAll<GeneralAverage>('student_general_averages', ['student_id', 'class_id', 'term']);

/** Crée la ligne, ou la modifie si un identifiant est fourni. */
export async function save<K extends keyof Tables>(
  table: K,
  values: Partial<Tables[K]>,
  id?: string,
): Promise<void> {
  const query = id
    ? supabase.from(table).update(values as never).eq('id', id)
    : supabase.from(table).insert(values as never);
  const { data, error } = await query.select('id');
  if (error) throw error;
  if (data.length === 0) throw new Error('not_found');
}

export async function remove(table: keyof Tables, id: string): Promise<void> {
  const { data, error } = await supabase.from(table).delete().eq('id', id).select('id');
  if (error) throw error;
  if (data.length === 0) throw new Error('not_found');
}

export type GradeInput = Pick<Grade, 'evaluation_id' | 'student_id' | 'score' | 'comment'>;

export async function saveGrades(grades: GradeInput[]): Promise<void> {
  const { error } = await supabase.from('grades').upsert(grades, { onConflict: 'evaluation_id,student_id' });
  if (error) throw error;
}
