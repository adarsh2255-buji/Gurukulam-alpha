-- Gurukulam: Exam Mark Tracking System - Complete Reference Schema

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

-- 1. Admins (manually added from Supabase Auth users)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.admins enable row level security;

create policy "Admins can view their own admin record"
  on public.admins for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;

-- 2. Students & Sequential Registration Numbers (GKM01, GKM02, ...)
create sequence if not exists public.student_reg_seq start with 1 increment by 1;

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_code text not null unique,
  full_name text not null,
  date_of_birth date not null,
  email text unique,
  grade_level text,
  parent_name text,
  parent_contact text,
  is_active boolean not null default true,
  approval_status text not null default 'pending'
    check (approval_status in ('pending', 'approved', 'rejected')),
  approved_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger set_students_updated_at
  before update on public.students
  for each row execute function public.set_updated_at();

-- 3. Subjects
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  max_marks numeric(6, 2) not null default 100 check (max_marks > 0),
  pass_marks numeric(6, 2) not null default 40 check (pass_marks >= 0 and pass_marks <= max_marks),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

-- 4. Exams
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null,
  term text,
  academic_year text,
  exam_date date not null,
  start_time time not null,
  duration_minutes integer not null check (duration_minutes > 0),
  total_marks numeric(6, 2) not null check (total_marks > 0),
  pass_marks numeric(6, 2) not null check (pass_marks >= 0),
  chapter text,
  topics text,
  instructions text,
  status text not null default 'Scheduled'
    check (status in ('Scheduled', 'Ongoing', 'Completed', 'Results Published', 'Cancelled')),
  results_published_at timestamptz,
  results_published_by uuid references auth.users(id) on delete set null,
  results_reopened_at timestamptz,
  results_reopened_by uuid references auth.users(id) on delete set null,
  reopen_reason text,
  has_published_before boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint exams_pass_marks_lte_total check (pass_marks <= total_marks)
);

create trigger set_exams_updated_at
  before update on public.exams
  for each row execute function public.set_updated_at();

-- 5. Exam Participants (explicit assigned student records per exam)
create table if not exists public.exam_participants (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  participation_status text not null default 'Assigned'
    check (participation_status in ('Assigned', 'Present', 'Absent', 'Exempted')),
  assigned_by uuid default auth.uid() references auth.users(id) on delete set null,
  assigned_at timestamptz not null default timezone('utc', now()),
  attendance_marked_at timestamptz,
  attendance_marked_by uuid references auth.users(id) on delete set null,
  constraint exam_participants_unique_student unique (exam_id, student_id)
);

-- 6. Exam Marks
create table if not exists public.exam_marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete cascade,
  exam_id uuid not null references public.exams(id) on delete cascade,
  participant_id uuid references public.exam_participants(id) on delete cascade,
  marks_obtained numeric(6, 2) check (marks_obtained is null or marks_obtained >= 0),
  is_draft boolean not null default true,
  remarks text,
  graded_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint exam_marks_unique_entry unique (student_id, subject_id, exam_id),
  constraint exam_marks_exam_student_unique unique (exam_id, student_id)
);

-- 7. Exam Mark Correction History
create table if not exists public.exam_mark_history (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  exam_mark_id uuid references public.exam_marks(id) on delete set null,
  previous_marks numeric(6, 2),
  new_marks numeric(6, 2),
  reason text not null check (length(btrim(reason)) > 0),
  modified_by uuid not null default auth.uid() references auth.users(id) on delete set null,
  modified_by_email text,
  modified_at timestamptz not null default timezone('utc', now())
);

create trigger set_exam_marks_updated_at
  before update on public.exam_marks
  for each row execute function public.set_updated_at();

-- Indexes
create index if not exists idx_students_created_by on public.students (created_by);
create index if not exists idx_students_approval_status on public.students (approval_status);
create index if not exists idx_students_approved_by on public.students (approved_by);
create index if not exists idx_students_approved_active on public.students (approval_status, is_active);
create index if not exists idx_subjects_created_by on public.subjects (created_by);
create index if not exists idx_exams_created_by on public.exams (created_by);
create index if not exists idx_exams_status on public.exams (status);
create index if not exists idx_exams_exam_date on public.exams (exam_date);
create index if not exists idx_exam_participants_exam_id on public.exam_participants (exam_id);
create index if not exists idx_exam_participants_student_id on public.exam_participants (student_id);
create index if not exists idx_exam_participants_assigned_by on public.exam_participants (assigned_by);
create index if not exists idx_exam_marks_student_id on public.exam_marks (student_id);
create index if not exists idx_exam_marks_exam_id on public.exam_marks (exam_id);
create index if not exists idx_exam_marks_subject_id on public.exam_marks (subject_id);
create index if not exists idx_exam_marks_graded_by on public.exam_marks (graded_by);

-- Student Registration & Login RPCs
create or replace function public.register_student(
  p_full_name text,
  p_date_of_birth date
)
returns table (
  id uuid,
  student_code text,
  full_name text,
  date_of_birth date,
  approval_status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_full_name, ''));
  v_next_num bigint;
  v_code text;
begin
  if length(v_name) < 1 then
    raise exception 'Student name is required';
  end if;

  if p_date_of_birth is null or p_date_of_birth > current_date then
    raise exception 'Please provide a valid date of birth';
  end if;

  v_next_num := nextval('public.student_reg_seq');
  v_code := 'GKM' || lpad(v_next_num::text, 2, '0');

  return query
  insert into public.students (
    student_code,
    full_name,
    date_of_birth,
    approval_status
  )
  values (
    v_code,
    v_name,
    p_date_of_birth,
    'pending'
  )
  returning
    students.id,
    students.student_code,
    students.full_name,
    students.date_of_birth,
    students.approval_status,
    students.created_at;
end;
$$;

revoke all on function public.register_student(text, date) from public;
grant execute on function public.register_student(text, date) to anon, authenticated;

create or replace function public.student_login(
  p_student_code text,
  p_date_of_birth date
)
returns table (
  found boolean,
  id uuid,
  student_code text,
  full_name text,
  date_of_birth date,
  approval_status text,
  approved_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_student_code, ''), '\s+', '', 'g'));
begin
  if length(v_code) < 1 or p_date_of_birth is null then
    return query select false, null::uuid, null::text, null::text, null::date, null::text, null::timestamptz;
    return;
  end if;

  return query
  select
    true,
    s.id,
    s.student_code,
    s.full_name,
    s.date_of_birth,
    s.approval_status,
    s.approved_at
  from public.students s
  where upper(s.student_code) = v_code
    and s.date_of_birth = p_date_of_birth
  limit 1;

  if not found then
    return query select false, null::uuid, null::text, null::text, null::date, null::text, null::timestamptz;
  end if;
end;
$$;

revoke all on function public.student_login(text, date) from public;
grant execute on function public.student_login(text, date) to anon, authenticated;

create or replace function public.create_exam_with_participants(
  p_title text,
  p_subject text,
  p_exam_date date,
  p_start_time time,
  p_duration_minutes integer,
  p_total_marks numeric,
  p_pass_marks numeric,
  p_chapter text default null,
  p_topics text default null,
  p_instructions text default null,
  p_status text default 'Scheduled',
  p_student_ids uuid[] default '{}'::uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_exam_id uuid;
  v_clean_title text := btrim(coalesce(p_title, ''));
  v_clean_subject text := btrim(coalesce(p_subject, ''));
  v_status text := coalesce(nullif(btrim(p_status), ''), 'Scheduled');
  v_eligible_count integer;
  v_requested_count integer;
begin
  if not (select public.is_admin()) then
    raise exception 'Only admins can create examinations';
  end if;

  if length(v_clean_title) < 1 then
    raise exception 'Exam name is required';
  end if;

  if length(v_clean_subject) < 1 then
    raise exception 'Subject is required';
  end if;

  if p_exam_date is null then
    raise exception 'Exam date is required';
  end if;

  if p_start_time is null then
    raise exception 'Start time is required';
  end if;

  if p_duration_minutes is null or p_duration_minutes <= 0 then
    raise exception 'Duration must be greater than 0 minutes';
  end if;

  if p_total_marks is null or p_total_marks <= 0 then
    raise exception 'Total marks must be greater than 0';
  end if;

  if p_pass_marks is null or p_pass_marks < 0 or p_pass_marks > p_total_marks then
    raise exception 'Pass marks must be between 0 and total marks';
  end if;

  if v_status not in ('Scheduled', 'Ongoing', 'Completed', 'Results Published', 'Cancelled') then
    raise exception 'Invalid examination status';
  end if;

  insert into public.exams (
    title,
    subject,
    exam_date,
    start_time,
    duration_minutes,
    total_marks,
    pass_marks,
    chapter,
    topics,
    instructions,
    status
  )
  values (
    v_clean_title,
    v_clean_subject,
    p_exam_date,
    p_start_time,
    p_duration_minutes,
    p_total_marks,
    p_pass_marks,
    nullif(btrim(coalesce(p_chapter, '')), ''),
    nullif(btrim(coalesce(p_topics, '')), ''),
    nullif(btrim(coalesce(p_instructions, '')), ''),
    v_status
  )
  returning id into v_exam_id;

  if p_student_ids is not null and coalesce(array_length(p_student_ids, 1), 0) > 0 then
    with unique_requested as (
      select distinct unnest(p_student_ids) as student_id
    ),
    eligible as (
      select s.id
      from public.students s
      join unique_requested ur on ur.student_id = s.id
      where s.approval_status = 'approved'
        and s.is_active = true
    )
    select
      (select count(*) from unique_requested),
      (select count(*) from eligible)
    into v_requested_count, v_eligible_count;

    if v_eligible_count <> v_requested_count then
      raise exception 'Only approved and active students can be assigned to an examination';
    end if;

    insert into public.exam_participants (exam_id, student_id, participation_status)
    select distinct v_exam_id, ur.student_id, 'Assigned'
    from (select unnest(p_student_ids) as student_id) ur
    on conflict (exam_id, student_id) do nothing;
  end if;

  return v_exam_id;
end;
$$;

revoke all on function public.create_exam_with_participants(
  text, text, date, time, integer, numeric, numeric, text, text, text, text, uuid[]
) from public;
grant execute on function public.create_exam_with_participants(
  text, text, date, time, integer, numeric, numeric, text, text, text, text, uuid[]
) to authenticated;

-- Row Level Security (RLS)
alter table public.students enable row level security;
alter table public.subjects enable row level security;
alter table public.exams enable row level security;
alter table public.exam_participants enable row level security;
alter table public.exam_marks enable row level security;

create policy "Users can view their own students"
  on public.students for select to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can insert their own students"
  on public.students for insert to authenticated
  with check ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can update their own students"
  on public.students for update to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by)
  with check ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can delete their own students"
  on public.students for delete to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can view their own subjects"
  on public.subjects for select to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can insert their own subjects"
  on public.subjects for insert to authenticated
  with check ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can update their own subjects"
  on public.subjects for update to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by)
  with check ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can delete their own subjects"
  on public.subjects for delete to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can view their own exams"
  on public.exams for select to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can insert their own exams"
  on public.exams for insert to authenticated
  with check ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can update their own exams"
  on public.exams for update to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by)
  with check ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Users can delete their own exams"
  on public.exams for delete to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = created_by);

create policy "Admins can view exam participants"
  on public.exam_participants for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can insert exam participants"
  on public.exam_participants for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can update exam participants"
  on public.exam_participants for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete exam participants"
  on public.exam_participants for delete to authenticated
  using ((select public.is_admin()));

create policy "Users can view their own exam marks"
  on public.exam_marks for select to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = graded_by);

create policy "Users can insert their own exam marks"
  on public.exam_marks for insert to authenticated
  with check ((select public.is_admin()) or (select auth.uid()) = graded_by);

create policy "Users can update their own exam marks"
  on public.exam_marks for update to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = graded_by)
  with check ((select public.is_admin()) or (select auth.uid()) = graded_by);

create policy "Users can delete their own exam marks"
  on public.exam_marks for delete to authenticated
  using ((select public.is_admin()) or (select auth.uid()) = graded_by);
