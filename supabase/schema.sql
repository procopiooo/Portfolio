-- =====================================================================
-- Esquema completo do portfólio (mateusprocopio.com.br) para um projeto
-- novo do Supabase. Pode rodar mais de uma vez sem problema.
--
-- Como usar: no projeto novo, abra SQL Editor → New query, cole este
-- arquivo inteiro e clique em Run.
-- =====================================================================

-- E-mail do administrador do painel /admin (o mesmo do AdminPanel.tsx)
-- Se mudar o e-mail do admin, troque nas políticas abaixo também.

-- ---------------------------------------------------------------------
-- 1. Conteúdo geral (Hero, Sobre, foto, Formação, Contatos e Experiência)
-- ---------------------------------------------------------------------
create table if not exists public.content (
  id uuid primary key default gen_random_uuid(),
  doc_id text not null unique default 'main',
  hero_title text not null default '',
  hero_subtitle text not null default '',
  about_text text not null default '',
  profile_image text not null default '',
  education jsonb not null default '[]'::jsonb,
  contacts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. Projetos
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  description text not null default '',
  image text not null default '',
  images text[] not null default '{}',
  category text not null default '',
  technologies text[] not null default '{}',
  link text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Clientes ("Quem confia no meu trabalho")
-- ---------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. Segurança: leitura pública, escrita só do administrador
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['content', 'projects', 'clients'] loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "%s_public_read" on public.%I', t, t);
    execute format('create policy "%s_public_read" on public.%I for select to anon, authenticated using (true)', t, t);

    execute format('drop policy if exists "%s_admin_write" on public.%I', t, t);
    execute format(
      'create policy "%s_admin_write" on public.%I for all to authenticated
         using ((auth.jwt() ->> ''email'') = ''mateus22rodrigues@gmail.com'')
         with check ((auth.jwt() ->> ''email'') = ''mateus22rodrigues@gmail.com'')',
      t, t
    );

    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 5. Storage: bucket público "portfolio" (fotos, prints e logos)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do update set public = true;

drop policy if exists "portfolio_public_read" on storage.objects;
create policy "portfolio_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio');

drop policy if exists "portfolio_admin_write" on storage.objects;
create policy "portfolio_admin_write"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'mateus22rodrigues@gmail.com')
  with check (bucket_id = 'portfolio' and (auth.jwt() ->> 'email') = 'mateus22rodrigues@gmail.com');

-- Faz a API enxergar as tabelas novas na hora
notify pgrst, 'reload schema';
