-- Msimbo Lab: official marking runs in a Netlify Function (Node + Pyodide).
-- It proves itself with a secret whose SHA-256 hash is kept here; it needs no service-role key.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.grader_keys (
  key_hash text primary key,
  note text,
  created_at timestamptz not null default now()
);

create or replace function public.grader_ok(p_secret text) returns boolean
language sql stable security definer set search_path = public, private as $$
  select exists (
    select 1 from private.grader_keys
    where key_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  )
$$;
revoke execute on function public.grader_ok(text) from public, anon, authenticated;

-- Every test for an exercise, hidden ones included: for the grader only.
create or replace function public.grader_tests(p_secret text, p_exercise text)
returns table (key text, kind text, label text, stdin text, call text, expected text, check_code text, hidden boolean, weight numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.grader_ok(p_secret) then raise exception 'Not allowed'; end if;
  return query
    select t.key, t.kind, t.label, t.stdin, t.call, t.expected, t.check_code, t.hidden, t.weight
    from public.test_cases t where t.exercise_code = p_exercise order by t.sort;
end $$;

-- Saves an official score: for the grader only.
create or replace function public.grader_record(
  p_secret text, p_learner uuid, p_exercise text, p_code text,
  p_client_result jsonb, p_server_result jsonb, p_score numeric, p_submitted_at timestamptz
) returns uuid language plpgsql security definer set search_path = public as $$
begin
  if not public.grader_ok(p_secret) then raise exception 'Not allowed'; end if;
  if not exists (select 1 from public.profiles where id = p_learner) then raise exception 'Unknown learner'; end if;
  return public.record_graded_submission(p_learner, p_exercise, p_code, p_client_result, p_server_result,
                                         least(greatest(p_score, 0), 100), p_submitted_at);
end $$;

revoke execute on function public.grader_tests(text, text) from public;
revoke execute on function public.grader_record(text, uuid, text, text, jsonb, jsonb, numeric, timestamptz) from public;
grant execute on function public.grader_tests(text, text) to anon, authenticated;
grant execute on function public.grader_record(text, uuid, text, text, jsonb, jsonb, numeric, timestamptz) to anon, authenticated;
