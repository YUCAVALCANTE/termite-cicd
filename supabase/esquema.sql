-- Termite.cicd: tabela do progresso na nuvem, no mesmo projeto Supabase dos outros jogos da Code Fauna
-- (a conta é a mesma; cada jogo guarda o próprio progresso numa tabela).
-- Rode no SQL Editor do Supabase (New query -> cole -> Run). Pode rodar de novo sem problema.

------------------------------------------------------------------------------------------
-- 1. Progresso de quem entra com Google ou GitHub (cada pessoa só lê e grava a própria linha)
------------------------------------------------------------------------------------------
create table if not exists public.progresso_cicd (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  dados      jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);
-- limite de tamanho: o progresso das missões, com previsões, erros recentes e revisão, cabe com folga em 200 KB
alter table public.progresso_cicd drop constraint if exists progresso_cicd_tamanho;
alter table public.progresso_cicd add constraint progresso_cicd_tamanho check (pg_column_size(dados) < 200000);

-- o projeto não dá permissão automática a tabela nova: o grant é explícito, além das regras de linha
grant select, insert, update, delete on public.progresso_cicd to authenticated;
alter table public.progresso_cicd enable row level security;

drop policy if exists "ler o proprio progresso" on public.progresso_cicd;
create policy "ler o proprio progresso" on public.progresso_cicd
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "criar o proprio progresso" on public.progresso_cicd;
create policy "criar o proprio progresso" on public.progresso_cicd
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "atualizar o proprio progresso" on public.progresso_cicd;
create policy "atualizar o proprio progresso" on public.progresso_cicd
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "apagar o proprio progresso" on public.progresso_cicd;
create policy "apagar o proprio progresso" on public.progresso_cicd
  for delete to authenticated using (auth.uid() = user_id);

------------------------------------------------------------------------------------------
-- 2. Apagar a própria conta: a mesma função dos outros jogos (idêntica, pode rodar de novo).
--    O progresso de todos os jogos e os certificados somem junto (on delete cascade).
------------------------------------------------------------------------------------------
create or replace function public.apagar_minha_conta()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'é preciso estar logado';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;

------------------------------------------------------------------------------------------
-- 3. Certificado com código (base comum do hub, docs/certificados.md). As tabelas e funções já existem
--    (code-fauna-tudo.sql). O Termite.cicd guarda as missões como objeto { id: { concluida: true, ... } } em
--    dados.missoes. O mínimo (27) são as 26 missões mais o projeto final aprovado, guardado como
--    "projeto-final": { concluida: true, nota }. O gerador de missões confere esse número.
------------------------------------------------------------------------------------------
-- O check de certificado_cursos.tabela é uma trava (emitir_certificado só lê dessas tabelas). Recria com a lista
-- conhecida + progresso_cicd + as tabelas já cadastradas, para não derrubar nenhum outro jogo.
do $$
declare lista text;
begin
  select string_agg(quote_literal(t), ', ' order by t) into lista from (
    select unnest(array['progresso', 'progresso_web', 'progresso_sepia', 'progresso_rs', 'progresso_sql', 'progresso_flow',
                        'progresso_sec', 'progresso_net', 'progresso_sh', 'progresso_math', 'progresso_ux', 'progresso_stat',
                        'progresso_alg', 'progresso_sys', 'progresso_money', 'progresso_fin', 'progresso_sheet', 'progresso_bi', 'progresso_cicd']) as t
    union select tabela from public.certificado_cursos) x;
  alter table public.certificado_cursos drop constraint if exists certificado_cursos_tabela_check;
  execute format('alter table public.certificado_cursos add constraint certificado_cursos_tabela_check check (tabela in (%s))', lista);
end $$;
insert into public.certificado_cursos (jogo, sigla, curso_pt, curso_en, tabela, chave, campo_ok, minimo)
values ('cicd', 'TRM', 'Termite.cicd · DevOps e CI/CD', 'Termite.cicd · DevOps and CI/CD', 'progresso_cicd', 'missoes', 'concluida', 27)
on conflict (jogo) do update set curso_pt = excluded.curso_pt, curso_en = excluded.curso_en,
  tabela = excluded.tabela, chave = excluded.chave, campo_ok = excluded.campo_ok, minimo = excluded.minimo;

------------------------------------------------------------------------------------------
-- 4. Métricas anônimas: a tabela eventos aceita jogo = 'cicd' (lista conhecida + jogos que já gravaram eventos,
--    para rodar de novo sem derrubar nenhum jogo). Nunca se grava o que a pessoa digita.
------------------------------------------------------------------------------------------
do $$
declare lista text;
begin
  select string_agg(quote_literal(j), ', ' order by j) into lista from (
    select unnest(array['py', 'web', 'lab', 'rs', 'sql', 'flow', 'sec', 'net', 'sh', 'math', 'ux', 'stat', 'alg', 'sys', 'money', 'fin', 'sheet', 'bi', 'cicd']) as j
    union select distinct jogo from public.eventos) x;
  alter table public.eventos drop constraint if exists eventos_jogo;
  alter table public.eventos drop constraint if exists eventos_jogo_check;
  execute format('alter table public.eventos add constraint eventos_jogo check (jogo in (%s))', lista);
end $$;
