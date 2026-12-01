-- Gurukulam: Exam Mark Tracking System - Initial Supabase Schema

-- Automatically update updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. Students
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_code text not null unique,
  full_name text not null,
  email text unique,
  grade_level text,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists set_students_updated_at on public.students;
create trigger set_students_updated_at
  before update on public.students
  for each row execute function public.set_updated_at();

-- 2. Subjects
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  max_marks numeric(6, 2) not null default 100 check (max_marks > 0),
  pass_marks numeric(6, 2) not null default 40 check (pass_marks >= 0 and pass_marks <= max_marks),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

-- 3. Exams
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  term text,
  academic_year text,
  exam_date date,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

-- 4. Exam Marks
create table if not exists public.exam_marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  exam_id uuid not null references public.exams(id) on delete cascade,
  marks_obtained numeric(6, 2) not null check (marks_obtained >= 0),
  remarks text,
  graded_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint exam_marks_unique_entry unique (student_id, subject_id, exam_id)
);

drop trigger if exists set_exam_marks_updated_at on public.exam_marks;
create trigger set_exam_marks_updated_at
  before update on public.exam_marks
  for each row execute function public.set_updated_at();

-- Indexes for foreign keys and common lookups
create index if not exists idx_students_created_by on public.students (created_by);
create index if not exists idx_subjects_created_by on public.subjects (created_by);
create index if not exists idx_exams_created_by on public.exams (created_by);
create index if not exists idx_exam_marks_student_id on public.exam_marks (student_id);
create index if not exists idx_exam_marks_exam_id on public.exam_marks (exam_id);
create index if not exists idx_exam_marks_subject_id on public.exam_marks (subject_id);
create index if not exists idx_exam_marks_graded_by on public.exam_marks (graded_by);

-- Row Level Security (RLS)
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.exams enable row level security;
alter table public.exam_marks enable row level security;

-- Students policies
create policy "Users can view their own students"
  on public.students for select
  to authenticated
  using ((select auth.uid()) = created_by);

create policy "Users can insert their own students"
  on public.students for insert
  to authenticated
  with check ((select auth.uid()) = created_by);

create policy "Users can update their own students"
  on public.students for update
  to authenticated
  using ((select auth.uid()) = created_by)
  with check ((select auth.uid()) = created_by);

create policy "Users can delete their own students"
  on public.students for delete
  to authenticated
  using ((select auth.uid()) = created_by);

-- Subjects policies
create policy "Users can view their own subjects"
  on public.subjects for select
  to authenticated
  using ((select auth.uid()) = created_by);

create policy "Users can insert their own subjects"
  on public.subjects for insert
  to authenticated
  with check ((select auth.uid()) = created_by);

create policy "Users can update their own subjects"
  on public.subjects for update
  to authenticated
  using ((select auth.uid()) = created_by)
  with check ((select auth.uid()) = created_by);

create policy "Users can delete their own subjects"
  on public.subjects for delete
  to authenticated
  using ((select auth.uid()) = created_by);

-- Exams policies
create policy "Users can view their own exams"
  on public.exams for select
  to authenticated
  using ((select auth.uid()) = created_by);

create policy "Users can insert their own exams"
  on public.exams for insert
  to authenticated
  with check ((select auth.uid()) = created_by);

create policy "Users can update their own exams"
  on public.exams for update
  to authenticated
  using ((select auth.uid()) = created_by)
  with check ((select auth.uid()) = created_by);

create policy "Users can delete their own exams"
  on public.exams for delete
  to authenticated
  using ((select auth.uid()) = created_by);

-- Exam marks policies
create policy "Users can view their own exam marks"
  on public.exam_marks for select
  to authenticated
  using ((select auth.uid()) = graded_by);

create policy "Users can insert their own exam marks"
  on public.exam_marks for insert
  to authenticated
  with check ((select auth.uid()) = graded_by);

create policy "Users can update their own exam marks"
  on public.exam_marks for update
  to authenticated
  using ((select auth.uid()) = graded_by)
  with check ((select auth.uid()) = graded_by);

create policy "Users can delete their own exam marks"
  on public.exam_marks for delete
  to authenticated
  using ((select auth.uid()) = graded_by);
