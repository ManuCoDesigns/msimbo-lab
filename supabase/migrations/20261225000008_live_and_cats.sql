-- Live lesson view and CATs (timed class tests).

-- ============================================================
-- CATs
-- ============================================================

create table public.cats (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 120),
  exercise_codes text[] not null check (cardinality(exercise_codes) between 1 and 10),
  duration_min int not null check (duration_min between 5 and 180),
  status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  opened_at timestamptz,
  closed_at timestamptz,
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now()
);
create index cats_class_idx on public.cats (class_id, created_at desc);

create table public.cat_sittings (
  cat_id uuid not null references public.cats(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  finished_at timestamptz,
  left_page int not null default 0,          -- times the learner switched away from the CAT
  primary key (cat_id, learner_id)
);

alter table public.submissions add column cat_id uuid references public.cats(id) on delete set null;
create index submissions_cat_idx on public.submissions (cat_id) where cat_id is not null;

-- Every question must be a real exercise; opening and closing stamp the time.
create or replace function public.cats_before_write()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from unnest(new.exercise_codes) c where not exists (select 1 from exercises e where e.code = c)) then
    raise exception 'A question in this CAT is not a known exercise';
  end if;
  new.exercise_codes := (select array_agg(distinct c order by c) from unnest(new.exercise_codes) c);
  if tg_op = 'UPDATE' then
    if old.status <> 'draft' and new.exercise_codes is distinct from old.exercise_codes then
      raise exception 'Questions can''t change once the CAT has opened';
    end if;
    if old.status = 'closed' and new.status <> 'closed' then
      raise exception 'A closed CAT can''t be reopened. Make a new one.';
    end if;
    new.class_id := old.class_id;
    new.created_by := old.created_by;
  end if;
  if new.status = 'open' and new.opened_at is null then new.opened_at := now(); end if;
  if new.status = 'closed' and new.closed_at is null then new.closed_at := now(); end if;
  return new;
end $$;
create trigger cats_before_write before insert or update on public.cats
  for each row execute function public.cats_before_write();

alter table public.cats enable row level security;
alter table public.cat_sittings enable row level security;

create policy "teacher manages cats" on public.cats for all to authenticated
  using (public.teaches_class(class_id)) with check (public.teaches_class(class_id));
create policy "learner reads class cats" on public.cats for select to authenticated
  using (status <> 'draft' and public.in_class(class_id));

create policy "read own or taught sittings" on public.cat_sittings for select to authenticated
  using (learner_id = auth.uid() or public.teaches(learner_id));
-- Sittings are written only through start_cat / finish_cat / cat_left_page below.

-- Learner starts (or resumes) a CAT. The clock starts on the first call.
create or replace function public.start_cat(p_cat uuid)
returns public.cat_sittings language plpgsql security definer set search_path = public as $$
declare c cats; s cat_sittings;
begin
  select * into c from cats where id = p_cat;
  if c.id is null or not public.in_class(c.class_id) then raise exception 'This CAT is not for your class'; end if;
  select * into s from cat_sittings where cat_id = p_cat and learner_id = auth.uid();
  if s.cat_id is not null then return s; end if;
  if c.status <> 'open' then raise exception 'This CAT is not open'; end if;
  insert into cat_sittings (cat_id, learner_id, ends_at)
  values (p_cat, auth.uid(), now() + make_interval(mins => c.duration_min))
  returning * into s;
  return s;
end $$;

create or replace function public.finish_cat(p_cat uuid)
returns public.cat_sittings language plpgsql security definer set search_path = public as $$
declare s cat_sittings;
begin
  update cat_sittings set finished_at = coalesce(finished_at, least(now(), ends_at))
   where cat_id = p_cat and learner_id = auth.uid()
  returning * into s;
  return s;
end $$;

create or replace function public.cat_left_page(p_cat uuid)
returns void language sql security definer set search_path = public as $$
  update cat_sittings set left_page = left_page + 1
   where cat_id = p_cat and learner_id = auth.uid() and finished_at is null and now() < ends_at;
$$;

-- The learner's own view of a CAT: questions, clock and best score per question so far.
create or replace function public.my_cat(p_cat uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c cats; s cat_sittings;
begin
  select * into c from cats where id = p_cat;
  if c.id is null or not public.in_class(c.class_id) or c.status = 'draft' then raise exception 'This CAT is not for your class'; end if;
  select * into s from cat_sittings where cat_id = p_cat and learner_id = auth.uid();
  return jsonb_build_object(
    'id', c.id, 'title', c.title, 'exercises', to_jsonb(c.exercise_codes), 'duration_min', c.duration_min,
    'status', c.status, 'closed_at', c.closed_at, 'now', now(),
    'sitting', case when s.cat_id is null then null else jsonb_build_object(
      'started_at', s.started_at, 'ends_at', s.ends_at, 'finished_at', s.finished_at) end,
    'best', coalesce((select jsonb_object_agg(exercise_code, best) from (
      select exercise_code, max(score) best from submissions
       where cat_id = p_cat and learner_id = auth.uid() group by exercise_code) b), '{}'::jsonb));
end $$;

-- The teacher's results table for one CAT.
create or replace function public.cat_results(p_cat uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c cats;
begin
  select * into c from cats where id = p_cat;
  if c.id is null or not (public.teaches_class(c.class_id)
     or (public.my_role() = 'admin' and exists (select 1 from classes k where k.id = c.class_id and k.school_id = public.my_school()))) then
    raise exception 'You do not teach this class';
  end if;
  return jsonb_build_object(
    'now', now(),
    'learners', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'name', p.full_name, 'adm', p.admission_no,
        'started_at', s.started_at, 'ends_at', s.ends_at, 'finished_at', s.finished_at, 'left_page', coalesce(s.left_page, 0),
        'best', coalesce((select jsonb_object_agg(exercise_code, best) from (
            select exercise_code, max(score) best from submissions x
             where x.cat_id = p_cat and x.learner_id = p.id group by exercise_code) b), '{}'::jsonb),
        'submits', (select count(*) from submissions x where x.cat_id = p_cat and x.learner_id = p.id)
      ) order by p.full_name)
      from enrollments en join profiles p on p.id = en.learner_id
      left join cat_sittings s on s.cat_id = p_cat and s.learner_id = p.id
     where en.class_id = c.class_id), '[]'::jsonb));
end $$;

-- ============================================================
-- Marking: CAT submissions are checked against the clock on the server
-- ============================================================

drop function if exists public.grader_record(text, uuid, text, text, jsonb, jsonb, numeric, timestamptz);
drop function if exists public.record_graded_submission(uuid, text, text, jsonb, jsonb, numeric, timestamptz);

create or replace function public.record_graded_submission(
  p_learner uuid, p_exercise text, p_code text, p_client_result jsonb,
  p_server_result jsonb, p_score numeric, p_submitted_at timestamptz, p_cat uuid default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_sub text;
begin
  insert into submissions (exercise_code, learner_id, code, client_result, server_result, score, status, submitted_at, cat_id)
  values (p_exercise, p_learner, p_code, p_client_result, p_server_result, p_score, 'graded', coalesce(p_submitted_at, now()), p_cat)
  on conflict (learner_id, exercise_code, submitted_at) do nothing
  returning id into v_id;

  if v_id is null then
    select id into v_id from submissions
     where learner_id = p_learner and exercise_code = p_exercise and submitted_at = p_submitted_at;
    return v_id;
  end if;

  insert into attempts (learner_id, exercise_code, submits, best_score, passed_at, last_code, updated_at)
  values (p_learner, p_exercise, 1, p_score, case when p_score >= 100 then now() end, p_code, now())
  on conflict (learner_id, exercise_code) do update set
    submits = attempts.submits + 1,
    best_score = greatest(attempts.best_score, excluded.best_score),
    passed_at = coalesce(attempts.passed_at, excluded.passed_at),
    last_code = excluded.last_code,
    updated_at = now();

  select u.sub_strand_id into v_sub from exercises e join units u on u.id = e.unit_id where e.code = p_exercise;
  perform public.recompute_competency(p_learner, v_sub);
  return v_id;
end $$;
revoke all on function public.record_graded_submission(uuid, text, text, jsonb, jsonb, numeric, timestamptz, uuid) from public, anon, authenticated;

create or replace function public.grader_record(
  p_secret text, p_learner uuid, p_exercise text, p_code text, p_client_result jsonb,
  p_server_result jsonb, p_score numeric, p_submitted_at timestamptz, p_cat uuid default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare c cats; s cat_sittings; grace interval := interval '90 seconds';
begin
  if not public.grader_ok(p_secret) then raise exception 'Not allowed'; end if;
  if not exists (select 1 from public.profiles where id = p_learner) then raise exception 'Unknown learner'; end if;
  if p_cat is not null then
    select * into c from cats where id = p_cat;
    select * into s from cat_sittings where cat_id = p_cat and learner_id = p_learner;
    if c.id is null or s.cat_id is null or not (p_exercise = any (c.exercise_codes)) then
      raise exception 'CAT: This question is not part of your CAT.';
    end if;
    if now() > s.ends_at + grace
       or (s.finished_at is not null and now() > s.finished_at + interval '30 seconds')
       or (c.status = 'closed' and now() > c.closed_at + grace) then
      raise exception 'CAT: Time is up. This answer was not recorded.';
    end if;
  end if;
  return public.record_graded_submission(p_learner, p_exercise, p_code, p_client_result, p_server_result,
                                         least(greatest(p_score, 0), 100), p_submitted_at, p_cat);
end $$;
revoke all on function public.grader_record(text, uuid, text, text, jsonb, jsonb, numeric, timestamptz, uuid) from public;
grant execute on function public.grader_record(text, uuid, text, text, jsonb, jsonb, numeric, timestamptz, uuid) to anon, authenticated;

-- ============================================================
-- Live lesson
-- ============================================================

-- Everything the live view needs in one call: what each learner is on right now,
-- a feed of recent submissions, and the checks the class keeps failing.
create or replace function public.class_live(p_class uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v jsonb;
begin
  if not (public.teaches_class(p_class)
     or (public.my_role() = 'admin' and exists (select 1 from classes k where k.id = p_class and k.school_id = public.my_school()))) then
    raise exception 'You do not teach this class';
  end if;

  with learners as (
    select p.id, p.full_name, p.admission_no
      from enrollments e join profiles p on p.id = e.learner_id
     where e.class_id = p_class
  ), cur as (
    select distinct on (a.learner_id) a.learner_id, a.exercise_code, a.runs, a.submits, a.hints_used, a.best_score, a.updated_at
      from attempts a join learners l on l.id = a.learner_id
     order by a.learner_id, a.updated_at desc
  ), recent as (
    select s.* from submissions s join learners l on l.id = s.learner_id
     where s.created_at > now() - interval '3 hours'
  ), latest as (
    select distinct on (learner_id, exercise_code) learner_id, exercise_code, score, submitted_at, server_result
      from recent order by learner_id, exercise_code, submitted_at desc
  ), fails as (
    select learner_id, exercise_code, count(*) filter (where score < 100) n
      from recent where created_at > now() - interval '30 minutes' group by 1, 2
  ), failing as (
    -- Checks failed in each learner's latest submission per exercise, with the real label (hidden ones too: this is the teacher's view).
    select l.learner_id, l.exercise_code, coalesce(t.label, r->>'label') label, coalesce(t.hidden, false) hidden
      from latest l
      cross join lateral jsonb_array_elements(coalesce(l.server_result->'results', '[]'::jsonb)) r
      left join test_cases t on t.exercise_code = l.exercise_code and t.key = r->>'id'
     where l.score < 100 and (r->>'passed')::boolean is false
  )
  select jsonb_build_object(
    'now', now(),
    'learners', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', l.id, 'name', l.full_name, 'adm', l.admission_no,
        'exercise', c.exercise_code, 'runs', c.runs, 'submits', c.submits, 'hints', c.hints_used,
        'best', c.best_score, 'active_at', c.updated_at,
        'last_score', lt.score, 'last_at', lt.submitted_at, 'recent_fails', coalesce(f.n, 0),
        'failing', (select coalesce(jsonb_agg(fg.label), '[]'::jsonb) from failing fg where fg.learner_id = l.id and fg.exercise_code = c.exercise_code)
      ) order by l.full_name)
      from learners l
      left join cur c on c.learner_id = l.id
      left join latest lt on lt.learner_id = l.id and lt.exercise_code = c.exercise_code
      left join fails f on f.learner_id = l.id and f.exercise_code = c.exercise_code), '[]'::jsonb),
    'feed', coalesce((
      select jsonb_agg(jsonb_build_object('learner', q.learner_id, 'exercise', q.exercise_code, 'score', q.score, 'at', q.created_at, 'cat', q.cat_id is not null) order by q.created_at desc)
      from (select * from recent order by created_at desc limit 40) q), '[]'::jsonb),
    'mistakes', coalesce((
      select jsonb_agg(jsonb_build_object('exercise', m.exercise_code, 'check', m.label, 'hidden', m.hidden, 'learners', m.n) order by m.n desc, m.exercise_code)
      from (select exercise_code, label, hidden, count(distinct learner_id) n from failing
             group by 1, 2, 3 order by 4 desc limit 8) m), '[]'::jsonb)
  ) into v;
  return v;
end $$;

-- Teacher-facing RPCs: signed-in users only (each checks the caller teaches the class).
revoke all on function public.class_live(uuid) from public, anon;
grant execute on function public.class_live(uuid) to authenticated;
revoke all on function public.cat_results(uuid) from public, anon;
grant execute on function public.cat_results(uuid) to authenticated;
revoke all on function public.my_cat(uuid) from public, anon;
grant execute on function public.my_cat(uuid) to authenticated;
revoke all on function public.start_cat(uuid) from public, anon;
grant execute on function public.start_cat(uuid) to authenticated;
revoke all on function public.finish_cat(uuid) from public, anon;
grant execute on function public.finish_cat(uuid) to authenticated;
revoke all on function public.cat_left_page(uuid) from public, anon;
grant execute on function public.cat_left_page(uuid) to authenticated;
revoke all on function public.cats_before_write() from public, anon, authenticated;

-- Live updates: the teacher's screen refreshes the moment a learner runs or submits.
-- Row Level Security still applies, so a teacher only receives their own learners' rows.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.attempts; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.submissions; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.cat_sittings; exception when duplicate_object then null; end;
  end if;
end $$;
