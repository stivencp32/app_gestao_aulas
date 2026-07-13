create extension if not exists pgcrypto;

do $$
begin
  create type public.tipo_vinculo_aluno as enum ('particular', 'escola');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.escolas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text,
  email text,
  endereco text,
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.alunos
  add column if not exists tipo_vinculo public.tipo_vinculo_aluno not null default 'particular',
  add column if not exists escola_id uuid references public.escolas(id) on delete set null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'alunos_escola_obrigatoria'
      and conrelid = 'public.alunos'::regclass
  ) then
    alter table public.alunos
      add constraint alunos_escola_obrigatoria check (
        (tipo_vinculo = 'particular' and escola_id is null)
        or (tipo_vinculo = 'escola' and escola_id is not null)
      );
  end if;
end $$;

create index if not exists idx_alunos_tipo_vinculo on public.alunos(tipo_vinculo);
create index if not exists idx_alunos_escola on public.alunos(escola_id);
