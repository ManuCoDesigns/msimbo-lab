-- Msimbo Lab: Row Level Security, helpers and triggers

-- ---------- Helpers (security definer so policies don't recurse) ----------

create or replace function public.my_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.my_school() returns uuid
language sql stable security definer set search_path = public as $$
  select school_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('teacher', 'admin', 'author'), false)
$$;

-- Does the signed-in teacher teach this learner?
create or replace function public.teaches(learner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.enrollments e
    join public.classes c on c.id = e.class_id
    where e.learner_id = learner and c.teacher_id = auth.uid()
  ) or (public.my_role() = 'admin' and exists (
    select 1 from public.profiles p where p.id = learner and p.school_id = public.my_school()
  ))
$$;

-- Class membership checks, as definer functions so classes/enrollments policies don't recurse.
create or replace function public.teaches_class(cls uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes c where c.id = cls and c.teacher_id = auth.uid())
$$;

create or replace function public.in_class(cls uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.enrollments e where e.class_id = cls and e.learner_id = auth.uid())
$$;

-- New sign-ups are always learners; staff roles are granted by an admin.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, admission_no)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'admission_no'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Enable RLS everywhere ----------

alter table public.grades enable row level security;
alter table public.strands enable row level security;
alter table public.sub_strands enable row level security;
alter table public.units enable row level security;
alter table public.exercises enable row level security;
alter table public.test_cases enable row level security;
alter table public.exercise_solutions enable row level security;
alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.enrollments enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.attempts enable row level security;
alter table public.code_comments enable row level security;
alter table public.competency_records enable row level security;

-- ---------- Curriculum: anyone signed in reads published content ----------

create policy "read grades" on public.grades for select to authenticated using (true);
create policy "read strands" on public.strands for select to authenticated using (true);
create policy "read sub_strands" on public.sub_strands for select to authenticated using (true);
create policy "read units" on public.units for select to authenticated using (published or public.is_staff());
create policy "read exercises" on public.exercises for select to authenticated using (published or public.is_staff());

-- Hidden tests are never readable by learners.
create policy "read visible tests" on public.test_cases for select to authenticated
  using (not hidden or public.my_role() in ('author', 'admin'));

create policy "authors read solutions" on public.exercise_solutions for select to authenticated
  using (public.my_role() in ('author', 'admin'));

-- Authors manage content.
create policy "authors write units" on public.units for all to authenticated
  using (public.my_role() in ('author', 'admin')) with check (public.my_role() in ('author', 'admin'));
create policy "authors write exercises" on public.exercises for all to authenticated
  using (public.my_role() in ('author', 'admin')) with check (public.my_role() in ('author', 'admin'));
create policy "authors write tests" on public.test_cases for all to authenticated
  using (public.my_role() in ('author', 'admin')) with check (public.my_role() in ('author', 'admin'));
create policy "authors write solutions" on public.exercise_solutions for all to authenticated
  using (public.my_role() in ('author', 'admin')) with check (public.my_role() in ('author', 'admin'));

-- ---------- Schools and people ----------

create policy "read own school" on public.schools for select to authenticated using (id = public.my_school());
create policy "admin updates school" on public.schools for update to authenticated
  using (id = public.my_school() and public.my_role() = 'admin');

create policy "read self" on public.profiles for select to authenticated using (id = auth.uid());
create policy "staff read school people" on public.profiles for select to authenticated
  using (public.is_staff() and school_id = public.my_school());
create policy "update own name" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and role = public.my_role() and school_id is not distinct from public.my_school());

-- ---------- Classes ----------

create policy "teacher reads classes" on public.classes for select to authenticated
  using (teacher_id = auth.uid() or (public.my_role() = 'admin' and school_id = public.my_school()));
create policy "learner reads own classes" on public.classes for select to authenticated
  using (public.in_class(id));
create policy "teacher creates classes" on public.classes for insert to authenticated
  with check (public.is_staff() and teacher_id = auth.uid() and school_id = public.my_school());
create policy "teacher edits classes" on public.classes for update to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "teacher deletes classes" on public.classes for delete to authenticated
  using (teacher_id = auth.uid());

create policy "read enrollments" on public.enrollments for select to authenticated
  using (learner_id = auth.uid() or public.teaches_class(class_id));
create policy "teacher removes learner" on public.enrollments for delete to authenticated
  using (public.teaches_class(class_id));

create policy "read assignments" on public.assignments for select to authenticated
  using (public.in_class(class_id) or public.teaches_class(class_id));
create policy "teacher manages assignments" on public.assignments for all to authenticated
  using (public.teaches_class(class_id)) with check (public.teaches_class(class_id));

-- ---------- Activity: written only by the grading function (service role) ----------

create policy "read own or taught submissions" on public.submissions for select to authenticated
  using (learner_id = auth.uid() or public.teaches(learner_id));
create policy "read own or taught attempts" on public.attempts for select to authenticated
  using (learner_id = auth.uid() or public.teaches(learner_id));
create policy "read own or taught levels" on public.competency_records for select to authenticated
  using (learner_id = auth.uid() or public.teaches(learner_id));
create policy "teacher overrides level" on public.competency_records for update to authenticated
  using (public.teaches(learner_id)) with check (public.teaches(learner_id));

create policy "read comments" on public.code_comments for select to authenticated
  using (exists (select 1 from public.submissions s where s.id = submission_id and (s.learner_id = auth.uid() or public.teaches(s.learner_id))));
create policy "teacher comments" on public.code_comments for insert to authenticated
  with check (author_id = auth.uid() and exists (select 1 from public.submissions s where s.id = submission_id and public.teaches(s.learner_id)));
