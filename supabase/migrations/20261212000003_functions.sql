-- Msimbo Lab: RPCs for onboarding, activity and CBC levels

alter table public.schools add column staff_code text not null unique
  default upper(substr(md5(gen_random_uuid()::text), 1, 8));

-- ---------- Onboarding ----------

-- A teacher with no school creates one and becomes its admin.
create or replace function public.register_school(p_name text, p_county text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_school uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if (select school_id from profiles where id = auth.uid()) is not null then
    raise exception 'You already belong to a school';
  end if;
  insert into schools (name, county) values (p_name, p_county) returning id into v_school;
  update profiles set school_id = v_school, role = 'admin' where id = auth.uid();
  return v_school;
end $$;

-- A teacher joins an existing school with the code its admin shares.
create or replace function public.join_school_as_teacher(p_staff_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_school uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select id into v_school from schools where staff_code = upper(trim(p_staff_code));
  if v_school is null then raise exception 'That staff code does not match any school'; end if;
  if exists (select 1 from enrollments where learner_id = auth.uid()) then
    raise exception 'Learner accounts cannot become teachers';
  end if;
  update profiles set school_id = v_school, role = 'teacher' where id = auth.uid();
  return v_school;
end $$;

-- A learner joins a class with the code their teacher shares.
create or replace function public.join_class(p_join_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_class classes%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into v_class from classes where join_code = upper(trim(p_join_code));
  if v_class.id is null then raise exception 'That class code does not match any class'; end if;
  if (select role from profiles where id = auth.uid()) <> 'learner' then
    raise exception 'Only learner accounts can join a class';
  end if;
  if (select school_id from profiles where id = auth.uid()) is distinct from v_class.school_id
     and (select school_id from profiles where id = auth.uid()) is not null then
    raise exception 'This class belongs to another school';
  end if;
  update profiles set school_id = v_class.school_id where id = auth.uid();
  insert into enrollments (class_id, learner_id) values (v_class.id, auth.uid())
    on conflict do nothing;
  return v_class.id;
end $$;

-- An admin changes a person's role inside their school.
create or replace function public.set_role(p_user uuid, p_role public.user_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() <> 'admin' then raise exception 'Only a school admin can change roles'; end if;
  if (select school_id from profiles where id = p_user) is distinct from public.my_school() then
    raise exception 'That person is not in your school';
  end if;
  update profiles set role = p_role where id = p_user;
end $$;

-- ---------- Activity counters (learner-callable, own row only) ----------

create or replace function public.record_run(p_exercise text, p_code text)
returns void language sql security definer set search_path = public as $$
  insert into attempts (learner_id, exercise_code, runs, last_code, updated_at)
  values (auth.uid(), p_exercise, 1, p_code, now())
  on conflict (learner_id, exercise_code)
  do update set runs = attempts.runs + 1, last_code = excluded.last_code, updated_at = now();
$$;

create or replace function public.record_hint(p_exercise text, p_hints int)
returns void language sql security definer set search_path = public as $$
  insert into attempts (learner_id, exercise_code, hints_used, updated_at)
  values (auth.uid(), p_exercise, p_hints, now())
  on conflict (learner_id, exercise_code)
  do update set hints_used = greatest(attempts.hints_used, excluded.hints_used), updated_at = now();
$$;

-- ---------- CBC levels ----------
-- Same rules as src/lib/cbc.ts. Bands come from the school's settings.

create or replace function public.recompute_competency(p_learner uuid, p_sub_strand text)
returns public.cbc_level language plpgsql security definer set search_path = public as $$
declare
  bands jsonb;
  total int; attempted int; passed int; hinted int;
  avg_score numeric; challenge_passed boolean; has_challenge boolean;
  lvl public.cbc_level;
begin
  select coalesce(s.pass_bands, '{"ee":80,"me":65,"ae":40}') into bands
    from profiles p left join schools s on s.id = p.school_id where p.id = p_learner;
  bands := coalesce(bands, '{"ee":80,"me":65,"ae":40}');

  select count(*),
         count(*) filter (where a.submits > 0),
         count(*) filter (where a.best_score >= 100),
         count(*) filter (where a.best_score >= 100 and a.hints_used > 0),
         coalesce(avg(coalesce(a.best_score, 0)), 0),
         coalesce(bool_or(e.difficulty = 'challenge' and a.best_score >= 100), false),
         coalesce(bool_or(e.difficulty = 'challenge'), false)
    into total, attempted, passed, hinted, avg_score, challenge_passed, has_challenge
    from exercises e
    join units u on u.id = e.unit_id
    left join attempts a on a.exercise_code = e.code and a.learner_id = p_learner
   where u.sub_strand_id = p_sub_strand and e.published;

  if total = 0 then return null; end if;

  if attempted * 2 < total or avg_score < (bands->>'ae')::numeric then lvl := 'BE';
  elsif avg_score >= (bands->>'ee')::numeric and (challenge_passed or not has_challenge) then lvl := 'EE';
  elsif avg_score >= (bands->>'me')::numeric then lvl := 'ME';
  else lvl := 'AE';
  end if;

  -- Relying on hints for most passes caps the level at AE.
  if passed > 0 and hinted * 2 > passed and lvl in ('EE', 'ME') then lvl := 'AE'; end if;

  insert into competency_records (learner_id, sub_strand_id, level, computed_level, evidence, updated_at)
  values (p_learner, p_sub_strand, lvl, lvl,
          jsonb_build_object('average', round(avg_score, 1), 'attempted', attempted, 'total', total,
                             'passed', passed, 'hinted', hinted, 'challenge_passed', challenge_passed),
          now())
  on conflict (learner_id, sub_strand_id) do update
    set computed_level = excluded.computed_level,
        level = case when competency_records.override_reason is null then excluded.level else competency_records.level end,
        evidence = excluded.evidence,
        updated_at = now();
  return lvl;
end $$;

-- Called only by the grading edge function (service role) after it grades a submission.
create or replace function public.record_graded_submission(
  p_learner uuid, p_exercise text, p_code text,
  p_client_result jsonb, p_server_result jsonb, p_score numeric, p_submitted_at timestamptz
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_sub text;
begin
  insert into submissions (exercise_code, learner_id, code, client_result, server_result, score, status, submitted_at)
  values (p_exercise, p_learner, p_code, p_client_result, p_server_result, p_score, 'graded', coalesce(p_submitted_at, now()))
  returning id into v_id;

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

revoke execute on function public.record_graded_submission(uuid, text, text, jsonb, jsonb, numeric, timestamptz) from public, anon, authenticated;
revoke execute on function public.recompute_competency(uuid, text) from public, anon, authenticated;

-- Teacher overrides a level with a reason.
create or replace function public.override_level(p_learner uuid, p_sub_strand text, p_level public.cbc_level, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.teaches(p_learner) then raise exception 'You do not teach this learner'; end if;
  if coalesce(trim(p_reason), '') = '' then raise exception 'Give a reason for the override'; end if;
  insert into competency_records (learner_id, sub_strand_id, level, computed_level, override_reason, overridden_by)
  values (p_learner, p_sub_strand, p_level, p_level, p_reason, auth.uid())
  on conflict (learner_id, sub_strand_id) do update
    set level = p_level, override_reason = p_reason, overridden_by = auth.uid(), updated_at = now();
end $$;

-- ---------- Teacher dashboard ----------

create or replace function public.class_overview(p_class uuid)
returns table (
  learner_id uuid, full_name text, admission_no text,
  sub_strand_id text, level public.cbc_level, average numeric,
  attempted int, total int, last_active timestamptz
) language plpgsql stable security definer set search_path = public as $$
begin
  if not (public.teaches_class(p_class) or public.my_role() = 'admin') then
    raise exception 'You do not teach this class';
  end if;
  return query
  select p.id, p.full_name, p.admission_no, ss.id, cr.level,
         coalesce((cr.evidence->>'average')::numeric, 0),
         coalesce((cr.evidence->>'attempted')::int, 0),
         coalesce((cr.evidence->>'total')::int, 0),
         (select max(a.updated_at) from attempts a where a.learner_id = p.id)
    from enrollments en
    join profiles p on p.id = en.learner_id
    join classes c on c.id = en.class_id
    join strands st on st.grade_level = c.grade_level
    join sub_strands ss on ss.strand_id = st.id and ss.mode = 'lab'
    left join competency_records cr on cr.learner_id = p.id and cr.sub_strand_id = ss.id
   where en.class_id = p_class
   order by p.full_name, ss.sort;
end $$;
