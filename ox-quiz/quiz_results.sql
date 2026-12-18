-- AI 디자인씽킹 OX 퀴즈 결과 저장
-- 학생은 결과를 넣기만 할 수 있고, 아무도 웹에서 읽을 수 없어요.
-- 결과는 Supabase 대시보드 > Table Editor > quiz_results 에서 확인합니다.

create table if not exists public.quiz_results (
  id         bigint generated always as identity primary key,
  quiz       text not null default 'ai-designthinking-ox' check (char_length(quiz) <= 60),
  name       text not null check (char_length(btrim(name)) between 1 and 20),
  answers    text not null check (answers ~ '^[OX]{10}$'),
  correct    int  not null default 0,
  score      int  not null default 0,
  created_at timestamptz not null default now()
);

-- 점수는 서버에서 정답과 비교해 직접 계산해요 (화면에서 보낸 점수는 믿지 않음)
create or replace function public.quiz_results_grade() returns trigger
language plpgsql set search_path = public as $$
declare
  key text := 'OXOXOXXOXO';
  n int := 0;
  i int;
begin
  new.name := btrim(new.name);
  for i in 1..10 loop
    if substr(new.answers, i, 1) = substr(key, i, 1) then n := n + 1; end if;
  end loop;
  new.correct := n;
  new.score := n * 10;
  new.created_at := now();
  return new;
end $$;

drop trigger if exists quiz_results_grade on public.quiz_results;
create trigger quiz_results_grade before insert on public.quiz_results
  for each row execute function public.quiz_results_grade();

alter table public.quiz_results enable row level security;

revoke all on public.quiz_results from anon, authenticated;
grant insert (quiz, name, answers) on public.quiz_results to anon, authenticated;

drop policy if exists "submit quiz result" on public.quiz_results;
create policy "submit quiz result" on public.quiz_results
  for insert to anon, authenticated with check (true);
