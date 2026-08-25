import fs from 'fs';
let code = fs.readFileSync('src/components/AdminPanel.tsx', 'utf-8');

code = code.replace(
  'console.error("Erro ao buscar conteudo:", err);',
  'console.warn("Conteúdo customizado ainda não carregado ou sem permissão (Admin).");'
);

fs.writeFileSync('src/components/AdminPanel.tsx', code);
