-- Msimbo Lab: quizzes for theory sub-strands (Strands 1.0 and 2.0).
-- Quizzes are formative and marked on the device; the best score sets the CBC level.

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete cascade,
  sub_strand_id text not null references public.sub_strands(id) on delete cascade,
  score numeric not null check (score between 0 and 100),
  answers jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index quiz_attempts_learner_idx on public.quiz_attempts (learner_id, sub_strand_id);

alter table public.quiz_attempts enable row level security;
create policy "read own or taught quiz attempts" on public.quiz_attempts for select to authenticated
  using (learner_id = auth.uid() or public.teaches(learner_id));

create or replace function public.record_quiz(p_sub_strand text, p_score numeric, p_answers jsonb)
returns public.cbc_level language plpgsql security definer set search_path = public as $$
declare
  bands jsonb; best numeric; lvl public.cbc_level;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not exists (select 1 from sub_strands where id = p_sub_strand and mode = 'theory') then
    raise exception 'Not a theory sub-strand';
  end if;
  insert into quiz_attempts (learner_id, sub_strand_id, score, answers)
  values (auth.uid(), p_sub_strand, least(greatest(p_score, 0), 100), coalesce(p_answers, '[]'));

  select coalesce(s.pass_bands, '{"ee":80,"me":65,"ae":40}') into bands
    from profiles p left join schools s on s.id = p.school_id where p.id = auth.uid();
  bands := coalesce(bands, '{"ee":80,"me":65,"ae":40}');
  select max(score) into best from quiz_attempts where learner_id = auth.uid() and sub_strand_id = p_sub_strand;

  lvl := case
    when best >= (bands->>'ee')::numeric then 'EE'
    when best >= (bands->>'me')::numeric then 'ME'
    when best >= (bands->>'ae')::numeric then 'AE'
    else 'BE' end;

  insert into competency_records (learner_id, sub_strand_id, level, computed_level, evidence, updated_at)
  values (auth.uid(), p_sub_strand, lvl, lvl, jsonb_build_object('best_quiz', best), now())
  on conflict (learner_id, sub_strand_id) do update
    set computed_level = excluded.computed_level,
        level = case when competency_records.override_reason is null then excluded.level else competency_records.level end,
        evidence = excluded.evidence, updated_at = now();
  return lvl;
end $$;
