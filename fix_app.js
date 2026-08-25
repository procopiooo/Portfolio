import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  ') : (',
  ') : (<>'
);

code = code.replace(
  '</motion.div>\n          )}',
  '</motion.div>\n          </>)}'
);

fs.writeFileSync('src/App.tsx', code);
