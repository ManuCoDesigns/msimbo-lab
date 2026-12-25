-- A phone that was offline can send the same saved submission more than once
-- (it retries on reconnect). Each submission carries the moment it was made,
-- so the same learner + exercise + moment is one submission, recorded once.

-- 1. Remove copies already recorded, keeping the first.
delete from public.submissions s
using public.submissions k
where s.learner_id = k.learner_id
  and s.exercise_code = k.exercise_code
  and s.submitted_at = k.submitted_at
  and (s.created_at, s.id) > (k.created_at, k.id);

-- 2. Make the submit counts match what's left.
update public.attempts a set submits = c.n
from (select learner_id, exercise_code, count(*)::int n from public.submissions group by 1, 2) c
where a.learner_id = c.learner_id and a.exercise_code = c.exercise_code;

-- 3. Never store a copy again.
create unique index if not exists submissions_once
  on public.submissions (learner_id, exercise_code, submitted_at);

create or replace function public.record_graded_submission(
  p_learner uuid, p_exercise text, p_code text, p_client_result jsonb,
  p_server_result jsonb, p_score numeric, p_submitted_at timestamptz)
returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_sub text;
begin
  insert into submissions (exercise_code, learner_id, code, client_result, server_result, score, status, submitted_at)
  values (p_exercise, p_learner, p_code, p_client_result, p_server_result, p_score, 'graded', coalesce(p_submitted_at, now()))
  on conflict (learner_id, exercise_code, submitted_at) do nothing
  returning id into v_id;

  if v_id is null then
    -- Already recorded: return the original and change nothing.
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

revoke all on function public.record_graded_submission(uuid, text, text, jsonb, jsonb, numeric, timestamptz) from public, anon, authenticated;
