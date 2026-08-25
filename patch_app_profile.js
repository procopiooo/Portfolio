import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Update Interface
code = code.replace(
  'aboutText: string;',
  'aboutText: string;\n  profileImage?: string;'
);

// Update Profile Image
code = code.replace(
  'src="/profile.png"',
  'src={content?.profileImage || "/profile.png"}'
);

fs.writeFileSync('src/App.tsx', code);
