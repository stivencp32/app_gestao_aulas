alter table public.perfil_tecnico
  add column if not exists genero text check (genero in ('feminino', 'masculino')),
  add column if not exists desafios_tecnicos_extras text[] not null default '{}',
  add column if not exists saude_vocal_extras text[] not null default '{}';
