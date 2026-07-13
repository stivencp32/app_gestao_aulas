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

create table if not exists public.alunos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  telefone text,
  email text,
  data_nascimento date,
  nivel text check (nivel in ('iniciante', 'intermediario', 'avancado')),
  tipo_vinculo public.tipo_vinculo_aluno not null default 'particular',
  escola_id uuid references public.escolas(id) on delete set null,
  objetivo_atual text,
  observacoes text,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint alunos_escola_obrigatoria check (
    (tipo_vinculo = 'particular' and escola_id is null)
    or (tipo_vinculo = 'escola' and escola_id is not null)
  )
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

create table if not exists public.agendamentos (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  data_inicio timestamptz not null,
  data_fim timestamptz not null,
  local text,
  status text not null default 'agendada'
    check (status in ('agendada', 'em_andamento', 'concluida', 'cancelada')),
  recorrente boolean not null default false,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.perfil_tecnico (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null unique references public.alunos(id) on delete cascade,
  genero text check (genero in ('feminino', 'masculino')),
  tipo_voz text check (
    tipo_voz in (
      'soprano',
      'mezzo_soprano',
      'contralto',
      'tenor',
      'baritono',
      'baixo'
    )
  ),
  nota_mais_grave_confortavel text,
  nota_mais_aguda_confortavel text,
  estilos_musicais text[] not null default '{}',
  objetivo_principal text check (
    objetivo_principal in (
      'hobby',
      'igreja',
      'performance_profissional',
      'gravacao',
      'tecnica_vocal',
      'outro'
    )
  ),
  desafios_tecnicos text[] not null default '{}',
  desafios_tecnicos_extras text[] not null default '{}',
  tem_refluxo boolean not null default false,
  tem_alergias boolean not null default false,
  tem_rouquidao_frequente boolean not null default false,
  teve_calos_vocais boolean not null default false,
  teve_patologia_vocal boolean not null default false,
  saude_vocal_extras text[] not null default '{}',
  historico_saude_vocal text,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint perfil_tecnico_desafios_validos check (
    desafios_tecnicos <@ array[
      'afinacao',
      'percepcao_ritmica',
      'apoio_respiracao',
      'tensao_corporal',
      'transicao_registro'
    ]::text[]
  )
);

create table if not exists public.historico_aulas (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  agendamento_id uuid references public.agendamentos(id) on delete set null,
  afinacao smallint check (afinacao between 1 and 5),
  ritmo smallint check (ritmo between 1 and 5),
  respiracao smallint check (respiracao between 1 and 5),
  postura smallint check (postura between 1 and 5),
  interpretacao smallint check (interpretacao between 1 and 5),
  observacoes text,
  audio_url text,
  audio_storage_path text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.perfil_tecnico
  add column if not exists genero text check (genero in ('feminino', 'masculino')),
  add column if not exists desafios_tecnicos_extras text[] not null default '{}',
  add column if not exists saude_vocal_extras text[] not null default '{}';

create table if not exists public.parametros_acompanhamento (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid references public.alunos(id) on delete cascade,
  nome text not null,
  descricao text,
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.historico_aula_parametros (
  id uuid primary key default gen_random_uuid(),
  historico_aula_id uuid not null references public.historico_aulas(id) on delete cascade,
  parametro_id uuid references public.parametros_acompanhamento(id) on delete set null,
  nome text not null,
  nota smallint not null check (nota between 1 and 5),
  created_at timestamptz not null default now()
);

create table if not exists public.vocalises_check (
  id uuid primary key default gen_random_uuid(),
  historico_aula_id uuid not null references public.historico_aulas(id) on delete cascade,
  nome text not null,
  feito boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_alunos_nome on public.alunos using gin (to_tsvector('portuguese', nome));
create index if not exists idx_alunos_tipo_vinculo on public.alunos(tipo_vinculo);
create index if not exists idx_alunos_escola on public.alunos(escola_id);
create index if not exists idx_agendamentos_data_inicio on public.agendamentos(data_inicio);
create index if not exists idx_agendamentos_aluno on public.agendamentos(aluno_id);
create index if not exists idx_perfil_tecnico_aluno on public.perfil_tecnico(aluno_id);
create index if not exists idx_historico_aluno on public.historico_aulas(aluno_id);
create index if not exists idx_parametros_aluno on public.parametros_acompanhamento(aluno_id);
create index if not exists idx_historico_parametros_aula on public.historico_aula_parametros(historico_aula_id);
create index if not exists idx_vocalises_historico on public.vocalises_check(historico_aula_id);

-- Supabase Storage: crie um bucket chamado aula-audios.
-- Caminho sugerido: aula-audios/{aluno_id}/{historico_aula_id}/{timestamp}.webm
