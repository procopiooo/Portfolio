import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  ') : (<>\n                <>Meu nome é',
  ') : (\n                <>Meu nome é'
);

fs.writeFileSync('src/App.tsx', code);
