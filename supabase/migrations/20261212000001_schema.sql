-- Msimbo Lab: core schema
-- Curriculum content is keyed by curriculum codes (e.g. 'CS10.3.4-E01') so content files,
-- the database and reports all use the same identifiers.


-- ---------- Curriculum ----------

create table public.grades (
  level smallint primary key check (level between 10 and 12),
  title text not null,
  status text not null default 'planned' check (status in ('available', 'planned'))
);

create table public.strands (
  id text primary key,                       -- '10-3.0'
  grade_level smallint not null references public.grades(level) on delete cascade,
  code text not null,                        -- '3.0'
  title text not null,
  summary text not null default '',
  sort int not null default 0,
  unique (grade_level, code)
);

create table public.sub_strands (
  id text primary key,                       -- '10-3.4'
  strand_id text not null references public.strands(id) on delete cascade,
  code text not null,                        -- '3.4'
  title text not null,
  mode text not null default 'lab' check (mode in ('lab', 'theory')),
  outcomes jsonb not null default '[]',
  sort int not null default 0
);

create table public.units (
  id text primary key,                       -- '10-3.4/loops'
  sub_strand_id text not null references public.sub_strands(id) on delete cascade,
  title text not null,
  lesson_md text not null default '',
  sort int not null default 0,
  published boolean not null default true
);

create table public.exercises (
  code text primary key,                     -- 'CS10.3.4-E01'
  unit_id text not null references public.units(id) on delete cascade,
  title text not null,
  difficulty text not null default 'core' check (difficulty in ('core', 'challenge')),
  prompt_md text not null,
  starter_code text not null default '',
  sample_input text,
  language text not null default 'python',
  hints jsonb not null default '[]',
  sort int not null default 0,
  published boolean not null default true
);

create table public.test_cases (
  id uuid primary key default gen_random_uuid(),
  exercise_code text not null references public.exercises(code) on delete cascade,
  key text not null,                         -- 't1', 'h1'
  kind text not null check (kind in ('io', 'function', 'assert')),
  label text not null,
  stdin text,
  call text,
  expected text,
  check_code text,
  hidden boolean not null default false,
  weight numeric not null default 1,
  sort int not null default 0,
  unique (exercise_code, key)
);

-- Reference solutions: authors and the grading function only.
create table public.exercise_solutions (
  exercise_code text primary key references public.exercises(code) on delete cascade,
  solution text not null
);

-- ---------- People and classes ----------

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  county text,
  plan text not null default 'pilot',
  pass_bands jsonb not null default '{"ee": 80, "me": 65, "ae": 40}',
  created_at timestamptz not null default now()
);

create type public.user_role as enum ('learner', 'teacher', 'admin', 'author');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  school_id uuid references public.schools(id) on delete set null,
  role public.user_role not null default 'learner',
  full_name text not null default '',
  admission_no text,
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  grade_level smallint not null references public.grades(level),
  name text not null,                        -- '10 Blue'
  join_code text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 6)),
  teacher_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.enrollments (
  class_id uuid not null references public.classes(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, learner_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  unit_id text not null references public.units(id) on delete cascade,
  opens_at timestamptz not null default now(),
  due_at timestamptz,
  unique (class_id, unit_id)
);

-- ---------- Activity and assessment ----------

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  exercise_code text not null references public.exercises(code) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  code text not null,
  client_result jsonb,
  server_result jsonb,
  score numeric check (score between 0 and 100),
  status text not null default 'graded' check (status in ('pending', 'graded', 'error')),
  submitted_at timestamptz not null default now(),   -- when the learner pressed Submit (may be offline)
  created_at timestamptz not null default now()
);
create index submissions_learner_idx on public.submissions (learner_id, exercise_code, created_at desc);

create table public.attempts (
  learner_id uuid not null references public.profiles(id) on delete cascade,
  exercise_code text not null references public.exercises(code) on delete cascade,
  runs int not null default 0,
  submits int not null default 0,
  hints_used int not null default 0,
  best_score numeric not null default 0,
  passed_at timestamptz,
  last_code text,
  updated_at timestamptz not null default now(),
  primary key (learner_id, exercise_code)
);

create table public.code_comments (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  line int,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create type public.cbc_level as enum ('EE', 'ME', 'AE', 'BE');

create table public.competency_records (
  learner_id uuid not null references public.profiles(id) on delete cascade,
  sub_strand_id text not null references public.sub_strands(id) on delete cascade,
  level public.cbc_level not null,
  computed_level public.cbc_level not null,
  override_reason text,
  overridden_by uuid references public.profiles(id),
  evidence jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (learner_id, sub_strand_id)
);
