// Types correspondant à supabase/schema.sql.
export interface SchoolClass {
  id: string;
  name: string;
  school_year: string;
}

export interface Student {
  id: string;
  class_id: string;
  student_number: string | null;
  last_name: string;
  first_name: string;
  birth_date: string | null;
}

export interface Subject {
  id: string;
  name: string;
  coefficient: number;
}

export interface Chapter {
  id: string;
  subject_id: string;
  title: string;
  position: number;
}

export interface Evaluation {
  id: string;
  class_id: string;
  subject_id: string;
  chapter_id: string | null;
  title: string;
  term: number;
  evaluation_date: string;
  max_score: number;
  coefficient: number;
}

export interface Grade {
  id: string;
  evaluation_id: string;
  student_id: string;
  score: number;
  comment: string | null;
  created_at: string;
}

export interface SubjectAverage {
  student_id: string;
  class_id: string;
  term: number;
  subject_id: string;
  average: number;
}

export interface GeneralAverage {
  student_id: string;
  class_id: string;
  term: number;
  average: number;
}

export interface Tables {
  classes: SchoolClass;
  students: Student;
  subjects: Subject;
  chapters: Chapter;
  evaluations: Evaluation;
  grades: Grade;
}
