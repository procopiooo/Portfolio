import fs from 'fs';
let code = fs.readFileSync('src/components/AdminPanel.tsx', 'utf-8');

// Update Interface
code = code.replace(
  'aboutText: string;',
  'aboutText: string;\n  profileImage?: string;'
);

// Update defaultContent
code = code.replace(
  'aboutText: "Sou um desenvolvedor apaixonado por tecnologia...",',
  'aboutText: "Sou um desenvolvedor apaixonado por tecnologia...",\n  profileImage: "",'
);

// We need a specific image upload handler for the profile photo
// Or we can just reuse `handleImageUpload` logic, but since `content` is an object, we need a new function or inline it.
// Let's add a function for it before `return (`

const functionToAdd = `
  const [uploadingProfile, setUploadingProfile] = useState(false);
  
  const handleProfileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploadingProfile(true);
    setError(null);
    try {
      const storageRef = ref(storage, \`profile/\${Date.now()}_\${file.name}\`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setContent({...content, profileImage: url});
      showSuccess("Foto de perfil enviada! Clique em 'Salvar Conteúdo' para aplicar.");
    } catch (err: any) {
      setError("Erro ao fazer upload da foto. Verifique o Storage.");
      console.error(err);
    } finally {
      setUploadingProfile(false);
    }
  };
`;

code = code.replace(
  '// Education Helpers',
  functionToAdd + '\n  // Education Helpers'
);

// Now in the general tab (TAB: GERAL)
const geralTabContent = `
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Foto de Perfil</label>
                    <div className="flex gap-4 items-center">
                      <input type="url" value={content.profileImage || ''} onChange={(e) => setContent({...content, profileImage: e.target.value})} className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500" placeholder="URL da foto ou faça o upload..." />
                      <div className="relative">
                        <input type="file" accept="image/*" onChange={handleProfileUpload} className="hidden" id="profile-upload" />
                        <label htmlFor="profile-upload" className="cursor-pointer px-4 py-3 bg-zinc-800 text-white rounded-xl hover:bg-zinc-700 transition-colors flex items-center gap-2 font-bold text-sm whitespace-nowrap">
                          {uploadingProfile ? <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div> : <Upload size={16} />}
                          {uploadingProfile ? 'Enviando...' : 'Upload de Foto'}
                        </label>
                      </div>
                    </div>
                    {content.profileImage && (
                      <div className="mt-4 w-24 h-24 rounded-2xl overflow-hidden border border-zinc-800 relative">
                        <img src={content.profileImage} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
`;

code = code.replace(
  '<div>\n                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Título Principal (Hero)</label>',
  geralTabContent + '\n                  <div>\n                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Título Principal (Hero)</label>'
);

fs.writeFileSync('src/components/AdminPanel.tsx', code);
