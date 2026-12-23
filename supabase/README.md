# Supabase do portfólio

## Criar a tabela de clientes num projeto que já existe

Rode `migrations/20261223_clients.sql` no SQL Editor **do mesmo projeto que o site usa**. O projeto certo é o que aparece em `VITE_SUPABASE_URL` nas variáveis de ambiente da Vercel.

## Migrar o site para outro projeto do Supabase

1. **Criar o esquema no projeto novo:** SQL Editor → New query → cole `schema.sql` → Run. Isso cria `content`, `projects` e `clients`, as permissões e o bucket público `portfolio`.
2. **Criar o usuário admin:** Authentication → Users → Add user, com o e-mail do admin e uma senha. O painel `/admin` entra com e-mail e senha.
3. **Copiar os dados e as imagens** do projeto antigo (o antigo só é lido):
   ```bash
   npm install
   OLD_SUPABASE_URL=https://ANTIGO.supabase.co \
   OLD_SUPABASE_ANON_KEY=chave_publica_do_antigo \
   NEW_SUPABASE_URL=https://NOVO.supabase.co \
   NEW_SUPABASE_SERVICE_ROLE_KEY=chave_service_role_do_novo \
   node scripts/migrar-supabase.mjs
   ```
   - A chave pública do antigo é a mesma `VITE_SUPABASE_PUBLISHABLE_KEY` que está na Vercel hoje.
   - A `service_role` do novo fica em Project Settings → API keys. Use só no terminal e nunca a coloque no código nem na Vercel.
4. **Apontar o site para o projeto novo:** na Vercel, em Settings → Environment Variables, troque `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` pelos valores do projeto novo (Production e Preview) e faça um Redeploy.
5. **Conferir:** abra o site e o `/admin`. Projetos, foto, textos e clientes devem aparecer iguais.

O projeto antigo não é alterado em nenhum passo. Ele pode ficar como cópia de segurança até você confirmar que está tudo certo.
