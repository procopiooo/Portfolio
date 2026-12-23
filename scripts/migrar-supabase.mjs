#!/usr/bin/env node
/**
 * Copia o conteúdo do portfólio de um projeto Supabase para outro.
 *
 * Copia as tabelas content, projects e clients e todas as imagens do bucket
 * "portfolio" que elas usam, trocando os endereços das imagens para o projeto novo.
 * O projeto antigo só é lido (com a chave pública, a mesma que o site usa).
 *
 * Antes: rode supabase/schema.sql no projeto novo.
 *
 * Uso (no seu computador, dentro da pasta do repositório):
 *   OLD_SUPABASE_URL=https://ANTIGO.supabase.co \
 *   OLD_SUPABASE_ANON_KEY=chave_publica_do_antigo \
 *   NEW_SUPABASE_URL=https://NOVO.supabase.co \
 *   NEW_SUPABASE_SERVICE_ROLE_KEY=chave_service_role_do_novo \
 *   node scripts/migrar-supabase.mjs
 *
 * A chave service_role dá acesso total ao projeto novo: use só no terminal,
 * nunca coloque no código, no .env commitado nem na Vercel.
 */
import { createClient } from '@supabase/supabase-js';

const {
  OLD_SUPABASE_URL,
  OLD_SUPABASE_ANON_KEY,
  NEW_SUPABASE_URL,
  NEW_SUPABASE_SERVICE_ROLE_KEY,
} = process.env;

if (!OLD_SUPABASE_URL || !OLD_SUPABASE_ANON_KEY || !NEW_SUPABASE_URL || !NEW_SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Faltam variáveis. Veja o comentário no topo deste arquivo.');
  process.exit(1);
}

const BUCKET = 'portfolio';
const oldDb = createClient(OLD_SUPABASE_URL, OLD_SUPABASE_ANON_KEY);
const newDb = createClient(NEW_SUPABASE_URL, NEW_SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const oldPublicPrefix = `${OLD_SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${BUCKET}/`;
const copiedFiles = new Map();

/** Copia um arquivo do bucket antigo para o novo e devolve o endereço novo. */
async function copyFile(url) {
  if (typeof url !== 'string' || !url.startsWith(oldPublicPrefix)) return url;
  if (copiedFiles.has(url)) return copiedFiles.get(url);

  const path = decodeURIComponent(url.slice(oldPublicPrefix.length).split('?')[0]);
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`  ! não consegui baixar ${path} (${res.status}), mantendo o endereço antigo`);
    copiedFiles.set(url, url);
    return url;
  }
  const body = new Uint8Array(await res.arrayBuffer());
  const contentType = res.headers.get('content-type') || undefined;
  const { error } = await newDb.storage.from(BUCKET).upload(path, body, { contentType, upsert: true });
  if (error) {
    console.warn(`  ! erro ao enviar ${path}: ${error.message}`);
    copiedFiles.set(url, url);
    return url;
  }
  const { data } = newDb.storage.from(BUCKET).getPublicUrl(path);
  console.log(`  ✓ imagem ${path}`);
  copiedFiles.set(url, data.publicUrl);
  return data.publicUrl;
}

/** Percorre qualquer valor (texto, lista, objeto) trocando os endereços de imagem. */
async function rewrite(value) {
  if (typeof value === 'string') return copyFile(value);
  if (Array.isArray(value)) return Promise.all(value.map(rewrite));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = await rewrite(v);
    return out;
  }
  return value;
}

async function copyTable(table, conflictKey) {
  console.log(`\n→ ${table}`);
  const { data, error } = await oldDb.from(table).select('*');
  if (error) {
    if (error.code === 'PGRST205' || error.code === '42P01') {
      console.log(`  (não existe no projeto antigo, pulando)`);
      return;
    }
    throw new Error(`Erro lendo ${table}: ${error.message}`);
  }
  if (!data || data.length === 0) {
    console.log('  (vazia)');
    return;
  }
  let rows = [];
  for (const row of data) rows.push(await rewrite(row));

  // Se o projeto antigo tiver colunas que o novo não tem, avisa e tenta de novo sem elas
  for (let attempt = 0; attempt < 10; attempt++) {
    const { error: upErr } = await newDb.from(table).upsert(rows, { onConflict: conflictKey });
    if (!upErr) {
      console.log(`  ✓ ${rows.length} registro(s) copiados`);
      return;
    }
    const missing = upErr.message.match(/Could not find the '([^']+)' column/);
    if (upErr.code === 'PGRST204' && missing) {
      console.warn(`  ! coluna "${missing[1]}" não existe no projeto novo, copiando sem ela`);
      rows = rows.map(({ [missing[1]]: _drop, ...rest }) => rest);
      continue;
    }
    throw new Error(`Erro gravando ${table}: ${upErr.message}`);
  }
  throw new Error(`Erro gravando ${table}: colunas demais diferentes entre os projetos`);
}

try {
  await copyTable('content', 'doc_id');
  await copyTable('projects', 'id');
  await copyTable('clients', 'id');
  console.log('\nPronto! Agora troque VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY na Vercel e faça um novo deploy.');
} catch (err) {
  console.error('\nA migração parou:', err.message);
  process.exit(1);
}
