-- App Prof : schéma pour un projet Supabase NEUF.
-- A exécuter une seule fois dans SQL Editor.
-- Chaque enseignant ne voit que ses propres données (RLS).

begin;

create table public.classes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (btrim(name) <> ''),
  school_year text not null check (school_year ~ '^\d{4}-\d{4}$'),   -- ex. 2026-2027
  created_at  timestamptz not null default now(),
  unique (teacher_id, name, school_year),
  unique (id, teacher_id)
);

create table public.students (
  id             uuid primary key default gen_random_uuid(),
  teacher_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  class_id       uuid not null,
  student_number text,
  last_name      text not null check (btrim(last_name) <> ''),
  first_name     text not null default '',
  birth_date     date,
  created_at     timestamptz not null default now(),
  unique (teacher_id, student_number),
  unique (id, teacher_id),
  -- La classe doit appartenir au même enseignant.
  foreign key (class_id, teacher_id) references public.classes (id, teacher_id)
);

create table public.subjects (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (btrim(name) <> ''),
  coefficient numeric(4,2) not null default 1 check (coefficient > 0),
  created_at  timestamptz not null default now(),
  unique (teacher_id, name),
  unique (id, teacher_id)
);

create table public.chapters (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  subject_id uuid not null,
  title      text not null check (btrim(title) <> ''),
  position   integer not null default 1 check (position > 0),
  created_at timestamptz not null default now(),
  unique (id, subject_id),
  foreign key (subject_id, teacher_id)
    references public.subjects (id, teacher_id) on delete cascade
);

create table public.evaluations (
  id              uuid primary key default gen_random_uuid(),
  teacher_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  class_id        uuid not null,
  subject_id      uuid not null,
  chapter_id      uuid,
  title           text not null check (btrim(title) <> ''),
  term            smallint not null default 1 check (term between 1 and 3),   -- trimestre
  evaluation_date date not null default current_date,
  max_score       numeric(5,2) not null default 20 check (max_score > 0),
  coefficient     numeric(4,2) not null default 1 check (coefficient > 0),
  created_at      timestamptz not null default now(),
  unique (id, teacher_id),
  foreign key (class_id, teacher_id) references public.classes (id, teacher_id),
  foreign key (subject_id, teacher_id) references public.subjects (id, teacher_id),
  foreign key (chapter_id, subject_id)
    references public.chapters (id, subject_id) on delete set null (chapter_id)
);

create table public.grades (
  id            uuid primary key default gen_random_uuid(),
  teacher_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  evaluation_id uuid not null,
  student_id    uuid not null,
  score         numeric(5,2) not null check (score >= 0),
  comment       text,
  created_at    timestamptz not null default now(),
  unique (evaluation_id, student_id),
  foreign key (evaluation_id, teacher_id)
    references public.evaluations (id, teacher_id) on delete cascade,
  foreign key (student_id, teacher_id)
    references public.students (id, teacher_id) on delete cascade
);

-- Refuse une note supérieure au barème, ou un élève d'une autre classe.
create function public.check_grade() returns trigger
language plpgsql set search_path = '' as $$
declare
  ev public.evaluations%rowtype;
begin
  select * into ev from public.evaluations where id = new.evaluation_id;
  if new.score > ev.max_score then
    raise exception 'La note dépasse le barème (%).', ev.max_score using errcode = 'check_violation';
  end if;
  if not exists (select 1 from public.students s
                 where s.id = new.student_id and s.class_id = ev.class_id) then
    raise exception 'Cet élève n''appartient pas à la classe évaluée.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger grades_check
  before insert or update of score, student_id, evaluation_id on public.grades
  for each row execute function public.check_grade();

-- Empêche de baisser un barème sous une note déjà saisie.
create function public.check_max_score() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.grades g
             where g.evaluation_id = new.id and g.score > new.max_score) then
    raise exception 'Des notes dépassent ce nouveau barème.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger evaluations_check
  before update of max_score on public.evaluations
  for each row execute function public.check_max_score();

-- Sécurité : droits et règles RLS identiques sur chaque table.
do $$
declare
  t text;
begin
  foreach t in array array['classes','students','subjects','chapters','evaluations','grades']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using ((select auth.uid()) = teacher_id)
         with check ((select auth.uid()) = teacher_id)', t || '_owner', t);
  end loop;
end;
$$;

create index on public.students (class_id);
create index on public.chapters (subject_id);
create index on public.evaluations (class_id, subject_id);
create index on public.grades (student_id);

-- Moyennes par matière, ramenées sur 20 et pondérées par le coefficient d'évaluation.
create view public.student_subject_averages with (security_invoker = true) as
select g.teacher_id, g.student_id, e.class_id, e.term, e.subject_id,
       s.coefficient as subject_coefficient,
       round(sum(g.score / e.max_score * 20 * e.coefficient) / sum(e.coefficient), 2) as average
from public.grades g
join public.evaluations e on e.id = g.evaluation_id
join public.subjects s on s.id = e.subject_id
group by g.teacher_id, g.student_id, e.class_id, e.term, e.subject_id, s.coefficient;

-- Moyenne générale, pondérée par le coefficient des matières.
create view public.student_general_averages with (security_invoker = true) as
select teacher_id, student_id, class_id, term,
       round(sum(average * subject_coefficient) / sum(subject_coefficient), 2) as average
from public.student_subject_averages
group by teacher_id, student_id, class_id, term;

revoke all on public.student_subject_averages, public.student_general_averages from anon, authenticated;
grant select on public.student_subject_averages, public.student_general_averages to authenticated;

commit;
