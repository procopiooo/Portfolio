# Supabase do portfólio

## Montar um Supabase novo do zero

1. **Criar tudo:** no projeto novo, abra SQL Editor → New query, cole `schema.sql` inteiro e clique em Run. Isso cria as tabelas `content`, `projects` e `clients`, as permissões (leitura pública, escrita só do admin) e o bucket público `portfolio` para as imagens.
2. **Criar o usuário admin:** Authentication → Users → Add user → Create new user, com o e-mail do admin e uma senha. O painel `/admin` entra com esse e-mail e essa senha.
3. **Apontar o site para o projeto novo:** na Vercel, em Settings → Environment Variables, troque `VITE_SUPABASE_URL` (Project URL) e `VITE_SUPABASE_PUBLISHABLE_KEY` (chave pública/anon) pelos valores do projeto novo, em Production e Preview. Os dois ficam em Project Settings → API no Supabase.
4. **Redeploy:** Deployments → último deploy → Redeploy.

Com o banco vazio, o site mostra os textos, projetos, experiências e formação padrão do código. O que você cadastrar no `/admin` passa a valer no lugar deles.

## Só a tabela de clientes num projeto que já existe

Rode `migrations/20261223_clients.sql` no SQL Editor do mesmo projeto que o site usa.
