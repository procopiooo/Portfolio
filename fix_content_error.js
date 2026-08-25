import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  'console.error("Erro content", err);',
  'console.warn("Conteúdo customizado ainda não carregado ou sem permissão, usando o padrão.");'
);

fs.writeFileSync('src/App.tsx', code);
