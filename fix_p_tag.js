import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  '<p className="text-zinc-400 text-lg leading-relaxed mb-6 font-light">\n              {content?.aboutText ? (',
  '<div className="text-zinc-400 text-lg leading-relaxed mb-6 font-light">\n              {content?.aboutText ? ('
);

code = code.replace(
  '              )}\n            </p>\n            {!content?.aboutText && (<p className="text-zinc-400',
  '              )}\n            </div>\n            {!content?.aboutText && (<p className="text-zinc-400'
);

fs.writeFileSync('src/App.tsx', code);
