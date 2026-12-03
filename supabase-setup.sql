-- =====================================================
-- WEB PORTFÓLIO: tabelas do site (alunos, trabalhos, banners)
-- Supabase > SQL Editor > New query > cola tudo > Run
-- Pode ser executado mais de uma vez sem problema.
-- =====================================================

-- 1) PERFIS DE ESTUDANTES
create table if not exists public.alunos (
  id        text primary key,
  nome      text    not null,
  ano       integer not null default 0,     -- turma / ano
  bio       text    not null default '',
  contacto  text    not null default '',
  foto      text    not null default '',    -- imagem (comprimida) do perfil
  ts        bigint  not null default (extract(epoch from now()) * 1000)::bigint
);

-- 2) TRABALHOS (apagar um perfil apaga também os seus trabalhos)
create table if not exists public.trabalhos (
  id         text primary key,
  titulo     text    not null,
  autor      text    not null references public.alunos(id) on delete cascade,
  cat        text    not null default 'Outro',   -- Design Gráfico, Web Design, ...
  tipo       text    not null default 'i' check (tipo in ('i', 'g')),  -- i = individual, g = grupo
  grupo      text    not null default '',        -- nome do grupo
  membros    jsonb   not null default '[]'::jsonb,  -- lista de ids de alunos
  descricao  text    not null default '',
  img        text    not null default '',        -- imagem de capa
  fid        text    not null default '',        -- caminho do ficheiro no armazenamento
  fnome      text    not null default '',        -- nome original do ficheiro
  fsize      bigint  not null default 0,         -- tamanho em bytes
  ts         bigint  not null default (extract(epoch from now()) * 1000)::bigint
);

create index if not exists trabalhos_autor_idx on public.trabalhos (autor);

-- 3) BANNERS DO TOPO
create table if not exists public.banners (
  id      text primary key,
  img     text   not null default '',
  titulo  text   not null default '',
  sub     text   not null default '',
  ts      bigint not null default (extract(epoch from now()) * 1000)::bigint
);

-- 4) SEGURANÇA (RLS) e permissões: o site é aberto, sem login
alter table public.alunos    enable row level security;
alter table public.trabalhos enable row level security;
alter table public.banners   enable row level security;

do $$
declare t text;
begin
  foreach t in array array['alunos', 'trabalhos', 'banners'] loop
    execute format('drop policy if exists "%1$s_ler"    on public.%1$s', t);
    execute format('drop policy if exists "%1$s_criar"  on public.%1$s', t);
    execute format('drop policy if exists "%1$s_editar" on public.%1$s', t);
    execute format('drop policy if exists "%1$s_apagar" on public.%1$s', t);
    execute format('create policy "%1$s_ler"    on public.%1$s for select using (true)', t);
    execute format('create policy "%1$s_criar"  on public.%1$s for insert with check (true)', t);
    execute format('create policy "%1$s_editar" on public.%1$s for update using (true) with check (true)', t);
    execute format('create policy "%1$s_apagar" on public.%1$s for delete using (true)', t);
  end loop;
end $$;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.alunos, public.trabalhos, public.banners to anon, authenticated;

-- 5) TEMPO REAL: os outros veem as alterações sem recarregar a página
do $$
declare t text;
begin
  foreach t in array array['alunos', 'trabalhos', 'banners'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- 6) ARMAZENAMENTO: pasta pública "ficheiros" (máx. 50 MB por ficheiro, o máximo do plano gratuito)
insert into storage.buckets (id, name, public, file_size_limit)
values ('ficheiros', 'ficheiros', true, 52428800)
on conflict (id) do update
  set public = true,
      file_size_limit = 52428800;

drop policy if exists "ficheiros_ler"    on storage.objects;
drop policy if exists "ficheiros_enviar" on storage.objects;
drop policy if exists "ficheiros_apagar" on storage.objects;

create policy "ficheiros_ler"    on storage.objects for select using (bucket_id = 'ficheiros');
create policy "ficheiros_enviar" on storage.objects for insert with check (bucket_id = 'ficheiros');
create policy "ficheiros_apagar" on storage.objects for delete using (bucket_id = 'ficheiros');

-- (Opcional) se já tinhas corrido a versão antiga com a tabela "docs", podes removê-la:
-- drop table if exists public.docs;
