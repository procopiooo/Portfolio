-- Tabela de clientes exibidos na seção "Quem confia no meu trabalho" do portfólio.
-- Rode uma vez no Supabase: Dashboard → SQL Editor → New query → cole e clique em Run.

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo text not null default '',
  created_at timestamptz not null default now()
);

alter table public.clients enable row level security;

-- Qualquer visitante do site pode ver os clientes
drop policy if exists "clients_public_read" on public.clients;
create policy "clients_public_read"
  on public.clients for select
  to anon, authenticated
  using (true);

-- Só o administrador do portfólio (mesmo e-mail do painel /admin) pode cadastrar, editar e excluir
drop policy if exists "clients_admin_write" on public.clients;
create policy "clients_admin_write"
  on public.clients for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'mateus22rodrigues@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'mateus22rodrigues@gmail.com');

-- Permissões da API (necessárias em projetos que não expõem tabelas novas automaticamente)
grant select on public.clients to anon, authenticated;
grant insert, update, delete on public.clients to authenticated;

-- Faz a API do Supabase enxergar a tabela nova na hora
notify pgrst, 'reload schema';

-- As logos são enviadas para o bucket público "portfolio" já usado pelos projetos (pasta clients/).
