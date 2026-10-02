import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { User } from '@supabase/supabase-js';
import { Logo } from './Logo';
import { X, Plus, Edit2, Trash2, LogOut, Check, AlertCircle, Upload, Layout, User as UserIcon, BookOpen, MessageSquare, Briefcase } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  images?: string[];
  category: string;
  technologies: string[];
  link: string;
}

interface EducationItem {
  id: string;
  course: string;
  school: string;
  status: string;
  description: string;
}

interface PortfolioContent {
  hero_title: string;
  hero_subtitle: string;
  about_text: string;
  profile_image?: string;
  education: EducationItem[];
  contacts: {
    email: string;
    linkedin: string;
  };
}

const defaultContent: PortfolioContent = {
  hero_title: "Desenvolvedor de Software",
  hero_subtitle: "Transformando ideias em soluções reais.",
  about_text: "Sou um desenvolvedor apaixonado por tecnologia...",
  profile_image: "",
  education: [],
  contacts: { email: "", linkedin: "" }
};

export function AdminPanel({ onClose }: { onClose: () => void }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [content, setContent] = useState<PortfolioContent>(defaultContent);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loginPassword, setLoginPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'projetos' | 'geral' | 'formacao' | 'contatos'>('projetos');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form state projects
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [category, setCategory] = useState('');
  const [techInput, setTechInput] = useState('');
  const [link, setLink] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ALLOWED_EMAIL = 'mateus22rodrigues@gmail.com';

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      handleSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSession = (session: { user: User | null } | null) => {
    if (session?.user) {
      if (session.user.email === ALLOWED_EMAIL) {
        setUser(session.user);
        fetchProjects();
        fetchContent();
      } else {
        supabase.auth.signOut();
        setError('Acesso negado. Apenas o administrador pode acessar este painel.');
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  }

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase.from('projects').select('*');
      if (error && error.code !== 'PGRST205') throw error; // Ignore missing table
      if (data) setProjects(data as unknown as Project[]);
    } catch (err: unknown) {
      console.error(err);
      setError('Erro ao buscar projetos: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const fetchContent = async () => {
    try {
      const { data, error } = await supabase.from('content').select('*').eq('doc_id', 'main').single();
      if (error && error.code !== 'PGRST116' && error.code !== 'PGRST205') throw error; 
      if (data) {
        setContent({ ...defaultContent, ...(data as unknown as PortfolioContent) });
      }
    } catch (err: unknown) {
      console.warn("Conteúdo customizado não carregado: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  const saveContent = async (newContent: PortfolioContent) => {
    try {
      const { data, error } = await supabase.from('content').upsert({ doc_id: 'main', ...newContent }).select().single();
      if (error) throw error;
      if (data) {
        setContent(data as unknown as PortfolioContent);
        showSuccess("Conteúdo atualizado com sucesso!");
      }
    } catch (err: unknown) {
      setError('Erro ao salvar conteúdo: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({ 
        email: ALLOWED_EMAIL,
        password: loginPassword,
      });
      if (error) throw error;
      setLoginPassword('');
    } catch (err: unknown) {
      setError((err instanceof Error ? err.message : String(err)) || 'Erro ao fazer login. Verifique sua senha.');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const resetForm = () => {
    setIsEditing(false);
    setCurrentId('');
    setTitle('');
    setDescription('');
    setImage('');
    setImages([]);
    setCategory('');
    setTechInput('');
    setLink('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEdit = (proj: Project) => {
    setIsEditing(true);
    setCurrentId(proj.id);
    setTitle(proj.title);
    setDescription(proj.description);
    setImage(proj.image || '');
    setImages(proj.images || (proj.image ? [proj.image] : []));
    setCategory(proj.category);
    setTechInput(proj.technologies?.join(', ') || '');
    setLink(proj.link || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este projeto?')) {
      try {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw error;
        fetchProjects();
        showSuccess("Projeto deletado!");
      } catch (err: unknown) {
        setError('Erro ao deletar: ' + (err instanceof Error ? err.message : String(err)));
      }
    }
  };

  const convertDriveLink = (url: string) => {
    // Matches standard drive file ID format
    const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/uc?export=view&id=${match[1]}`;
    }
    // Matches open?id= format
    const matchOpen = url.match(/open\?id=([a-zA-Z0-9_-]+)/);
    if (matchOpen && matchOpen[1]) {
      return `https://drive.google.com/uc?export=view&id=${matchOpen[1]}`;
    }
    return url;
  };

  const handleAddUrl = () => {
    if (!imageUrlInput.trim()) return;
    const finalUrl = convertDriveLink(imageUrlInput.trim());
    setImages(prev => {
      const updated = [...prev, finalUrl];
      if (updated.length > 0 && !image) {
        setImage(updated[0]);
      }
      return updated;
    });
    setImageUrlInput('');
    showSuccess('URL da imagem adicionada!');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = Array.from(e.target.files);
    
    setUploadingImage(true);
    setError(null);
    try {
      const newUrls: string[] = [];
      for (const file of files) {
        const filePath = `projects/${Date.now()}_${file.name}`;
        const { error } = await supabase.storage.from('portfolio').upload(filePath, file);
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(filePath);
        newUrls.push(publicUrl);
      }
      
      setImages(prev => {
        const updated = [...prev, ...newUrls];
        if (updated.length > 0 && !image) {
          setImage(updated[0]);
        }
        return updated;
      });
      showSuccess(`${files.length > 1 ? 'Imagens enviadas' : 'Imagem enviada'} com sucesso!`);
    } catch (err: unknown) {
      setError("Erro ao fazer upload. Certifique-se de que o bucket 'portfolio' é público.");
      console.error(err);
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (indexToRemove: number) => {
    setImages(prev => {
      const updated = prev.filter((_, i) => i !== indexToRemove);
      if (images[indexToRemove] === image) {
        setImage(updated.length > 0 ? updated[0] : '');
      }
      return updated;
    });
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const techArray = techInput.split(',').map((t) => t.trim()).filter((t) => t.length > 0);
      const projectData = {
        title,
        description,
        image: images.length > 0 ? images[0] : image,
        images,
        category,
        technologies: techArray,
        link,
      };

      if (isEditing) {
        const { error } = await supabase.from('projects').update(projectData).eq('id', currentId);
        if (error) throw error;
        showSuccess("Projeto editado!");
      } else {
        const { error } = await supabase.from('projects').insert([projectData]);
        if (error) throw error;
        showSuccess("Projeto criado!");
      }
      resetForm();
      fetchProjects();
    } catch (err: unknown) {
      setError('Erro ao salvar: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  
  const [uploadingProfile, setUploadingProfile] = useState(false);
  
  const handleProfileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploadingProfile(true);
    setError(null);
    try {
      const filePath = `profile/${Date.now()}_${file.name}`;
      const { error } = await supabase.storage.from('portfolio').upload(filePath, file);
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(filePath);
      
      setContent({...content, profile_image: publicUrl});
      showSuccess("Foto de perfil enviada! Clique em 'Salvar Conteúdo' para aplicar.");
    } catch (err: unknown) {
      setError("Erro ao fazer upload da foto. Verifique o Storage.");
      console.error(err);
    } finally {
      setUploadingProfile(false);
    }
  };

  // Education Helpers
  const addEdu = () => {
    const newEdu = [...content.education, { id: Date.now().toString(), course: '', school: '', status: '', description: '' }];
    setContent({ ...content, education: newEdu });
  };
  
  const updateEdu = (index: number, field: keyof EducationItem, value: string) => {
    const newEdu = [...content.education];
    newEdu[index] = { ...newEdu[index], [field]: value };
    setContent({ ...content, education: newEdu });
  };

  const removeEdu = (index: number) => {
    const newEdu = content.education.filter((_, i) => i !== index);
    setContent({ ...content, education: newEdu });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 overflow-y-auto"
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors z-50"
      >
        <X size={24} />
      </button>

      <div className="w-full max-w-5xl bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="mb-2">
            <Logo variant="full" size="md" showGlow={false} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 mb-1">Hub Administrativo</h2>
          <p className="text-zinc-400 text-sm">Gerencie projetos, formação e conteúdo do portfólio</p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center gap-3 text-amber-300 text-xs sm:text-sm">
            <AlertCircle size={20} className="shrink-0 text-amber-400" />
            <p>
              Supabase não configurado. Adicione <code className="bg-black/50 px-1.5 py-0.5 rounded font-mono text-amber-200">VITE_SUPABASE_URL</code> e <code className="bg-black/50 px-1.5 py-0.5 rounded font-mono text-amber-200">VITE_SUPABASE_PUBLISHABLE_KEY</code> no seu arquivo <code className="bg-black/50 px-1.5 py-0.5 rounded font-mono text-amber-200">.env.local</code>.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400">
            <AlertCircle size={20} />
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        {successMsg && (
          <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-center gap-3 text-blue-400">
            <Check size={20} />
            <p className="text-sm">{successMsg}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-10">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : !user ? (
          <form onSubmit={handleLogin} className="flex flex-col items-center py-12 w-full max-w-sm mx-auto">
            <p className="mb-8 text-zinc-400 text-center">
              Área restrita. Apenas o administrador (<span className="text-blue-400">{ALLOWED_EMAIL}</span>) tem acesso a este painel.
            </p>
            <div className="w-full flex flex-col gap-4">
              <div>
                <label className="block text-xs uppercase text-zinc-500 font-bold mb-2">Senha</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500"
                  placeholder="Sua senha de administrador"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors shadow-lg"
              >
                Acessar Painel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Header / Logout */}
            <div className="flex justify-between items-center bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold">
                  {user.user_metadata?.avatar_url ? (
                    <img src={user.user_metadata.avatar_url} alt="Avatar" referrerPolicy="no-referrer" />
                  ) : (
                    <span>{(user.email || 'A')[0].toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm">{user.user_metadata?.full_name || user.email?.split('@')[0] || 'Administrador'}</p>
                  <p className="text-xs text-blue-400">{user.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-bold"
              >
                <LogOut size={16} /> Sair
              </button>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
              <button onClick={() => setActiveTab('projetos')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'projetos' ? 'bg-blue-500/10 text-blue-400' : 'text-zinc-400 hover:bg-zinc-800'}`}><Briefcase size={16}/> Projetos</button>
              <button onClick={() => setActiveTab('geral')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'geral' ? 'bg-blue-500/10 text-blue-400' : 'text-zinc-400 hover:bg-zinc-800'}`}><UserIcon size={16}/> Sobre Mim</button>
              <button onClick={() => setActiveTab('formacao')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'formacao' ? 'bg-blue-500/10 text-blue-400' : 'text-zinc-400 hover:bg-zinc-800'}`}><BookOpen size={16}/> Formação</button>
              <button onClick={() => setActiveTab('contatos')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors ${activeTab === 'contatos' ? 'bg-blue-500/10 text-blue-400' : 'text-zinc-400 hover:bg-zinc-800'}`}><MessageSquare size={16}/> Contatos</button>
            </div>

            {/* TAB: PROJETOS */}
            {activeTab === 'projetos' && (
              <>
                <form onSubmit={handleSubmitProject} className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
                  <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                    {isEditing ? <Edit2 size={20} className="text-blue-500" /> : <Plus size={20} className="text-blue-500" />}
                    {isEditing ? 'Editar Projeto' : 'Adicionar Novo Projeto'}
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Título</label>
                      <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="Ex: Sistema de Gestão" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Categoria</label>
                      <input type="text" required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="Ex: SISTEMA WEB" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Descrição</label>
                      <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 min-h-[100px]" placeholder="Descreva o projeto..." />
                    </div>
                    
                    {/* Imagens com Upload */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Imagens do Projeto (A primeira será a capa)</label>
                      
                      <div className="flex flex-col md:flex-row gap-4 mb-4">
                        <div className="flex-1 flex gap-2">
                          <input 
                            type="text" 
                            value={imageUrlInput} 
                            onChange={(e) => setImageUrlInput(e.target.value)} 
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" 
                            placeholder="URL da Imagem ou Link do Google Drive" 
                          />
                          <button 
                            type="button" 
                            onClick={handleAddUrl}
                            className="px-6 bg-zinc-800 text-white rounded-xl hover:bg-zinc-700 transition-colors font-bold whitespace-nowrap"
                          >
                            Adicionar URL
                          </button>
                        </div>
                        <div className="flex items-center justify-center text-zinc-500 text-sm font-bold">
                          OU
                        </div>
                        <div className="relative w-full md:w-auto">
                          <input type="file" multiple accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" id="file-upload" />
                          <label htmlFor="file-upload" className="cursor-pointer w-full px-6 py-3 bg-zinc-800 text-white rounded-xl hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2 font-bold text-sm whitespace-nowrap h-full">
                            {uploadingImage ? <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div> : <Upload size={16} />}
                            {uploadingImage ? 'Enviando...' : 'Fazer Upload'}
                          </label>
                        </div>
                      </div>
                      
                      {images.length > 0 && (
                        <div className="mt-4 flex gap-4 flex-wrap">
                          {images.map((imgUrl, idx) => (
                            <div key={idx} className="w-32 h-20 rounded-lg overflow-hidden border border-zinc-800 relative group">
                              <img src={imgUrl} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                              {idx === 0 && (
                                <div className="absolute top-1 left-1 bg-blue-500 text-black text-[9px] font-bold px-2 py-0.5 rounded-sm z-10">CAPA</div>
                              )}
                              <button type="button" onClick={() => removeImage(idx)} className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white z-20">
                                <Trash2 size={20} className="text-red-400" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Link do Projeto</label>
                      <input type="text" value={link} onChange={(e) => setLink(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="https:// ou #" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Tecnologias (separadas por vírgula)</label>
                      <input type="text" required value={techInput} onChange={(e) => setTechInput(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="React, Tailwind, Firebase..." />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button type="submit" disabled={uploadingImage} className="flex-1 bg-blue-500 text-black font-bold py-3 rounded-xl hover:bg-blue-400 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                      <Check size={20} /> {isEditing ? 'Salvar Alterações' : 'Cadastrar Projeto'}
                    </button>
                    {isEditing && (
                      <button type="button" onClick={resetForm} className="px-6 bg-zinc-800 text-white font-bold py-3 rounded-xl hover:bg-zinc-700 transition-colors">
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                <div>
                  <h3 className="text-xl font-bold mb-4 text-white">Projetos Cadastrados</h3>
                  <div className="grid gap-4">
                    {projects.length === 0 ? (
                      <p className="text-zinc-500 text-center py-8 bg-zinc-950 rounded-2xl border border-zinc-800">Nenhum projeto cadastrado.</p>
                    ) : (
                      projects.map((proj) => (
                        <div key={proj.id} className="flex flex-col sm:flex-row items-center gap-4 bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                          <img src={proj.image} alt={proj.title} className="w-24 h-16 object-cover rounded-lg" />
                          <div className="flex-1">
                            <h4 className="font-bold text-lg">{proj.title}</h4>
                            <p className="text-xs text-blue-400">{proj.category}</p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleEdit(proj)} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-colors"><Edit2 size={18} /></button>
                            <button onClick={() => handleDelete(proj.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"><Trash2 size={18} /></button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* TAB: GERAL */}
            {activeTab === 'geral' && (
              <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
                <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2"><UserIcon size={20} className="text-blue-500" /> Seção: Sobre Mim e Início</h3>
                <div className="grid gap-6 mb-6">
                  
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Foto de Perfil</label>
                    <div className="flex gap-4 items-center">
                      <input type="url" value={content.profile_image || ''} onChange={(e) => setContent({...content, profile_image: e.target.value})} className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="URL da foto ou faça o upload..." />
                      <div className="relative">
                        <input type="file" accept="image/*" onChange={handleProfileUpload} className="hidden" id="profile-upload" />
                        <label htmlFor="profile-upload" className="cursor-pointer px-4 py-3 bg-zinc-800 text-white rounded-xl hover:bg-zinc-700 transition-colors flex items-center gap-2 font-bold text-sm whitespace-nowrap">
                          {uploadingProfile ? <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div> : <Upload size={16} />}
                          {uploadingProfile ? 'Enviando...' : 'Upload de Foto'}
                        </label>
                      </div>
                    </div>
                    {content.profile_image && (
                      <div className="mt-4 w-24 h-24 rounded-2xl overflow-hidden border border-zinc-800 relative">
                        <img src={content.profile_image} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Título Principal (Hero)</label>
                    <input type="text" value={content.hero_title} onChange={(e) => setContent({...content, hero_title: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Subtítulo Principal (Hero)</label>
                    <input type="text" value={content.hero_subtitle} onChange={(e) => setContent({...content, hero_subtitle: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Texto "Sobre Mim"</label>
                    <textarea value={content.about_text} onChange={(e) => setContent({...content, about_text: e.target.value})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 min-h-[150px]" />
                  </div>
                </div>
                <button onClick={() => saveContent(content)} className="w-full bg-blue-500 text-black font-bold py-3 rounded-xl hover:bg-blue-400 transition-colors flex items-center justify-center gap-2">
                  <Check size={20} /> Salvar Conteúdo
                </button>
              </div>
            )}

            {/* TAB: FORMAÇÃO */}
            {activeTab === 'formacao' && (
              <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2"><BookOpen size={20} className="text-blue-500" /> Cursos e Especializações</h3>
                  <button onClick={addEdu} className="px-4 py-2 bg-blue-500/10 text-blue-400 font-bold rounded-lg hover:bg-blue-500/20 transition-colors flex items-center gap-2 text-sm">
                    <Plus size={16}/> Adicionar Novo
                  </button>
                </div>
                
                <div className="grid gap-6 mb-8">
                  {content.education.map((edu, idx) => (
                    <div key={edu.id} className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl relative group">
                      <button onClick={() => removeEdu(idx)} className="absolute top-4 right-4 p-2 bg-red-500/10 text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16}/></button>
                      <div className="grid md:grid-cols-2 gap-4 mb-4 pr-12">
                        <div>
                          <label className="block text-xs text-zinc-500 mb-1">Curso / Posição</label>
                          <input type="text" value={edu.course} onChange={(e) => updateEdu(idx, 'course', e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white" placeholder="Ex: Analista de Redes" />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-500 mb-1">Instituição</label>
                          <input type="text" value={edu.school} onChange={(e) => updateEdu(idx, 'school', e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white" placeholder="Ex: Forum Telecom" />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-500 mb-1">Status / Data</label>
                          <input type="text" value={edu.status} onChange={(e) => updateEdu(idx, 'status', e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white" placeholder="Ex: Em andamento" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs text-zinc-500 mb-1">Descrição</label>
                          <textarea value={edu.description} onChange={(e) => updateEdu(idx, 'description', e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white min-h-[60px]" placeholder="Breve resumo..." />
                        </div>
                      </div>
                    </div>
                  ))}
                  {content.education.length === 0 && <p className="text-zinc-500 text-center py-4">Nenhum curso adicionado.</p>}
                </div>
                
                <button onClick={() => saveContent(content)} className="w-full bg-blue-500 text-black font-bold py-3 rounded-xl hover:bg-blue-400 transition-colors flex items-center justify-center gap-2">
                  <Check size={20} /> Salvar Formações
                </button>
              </div>
            )}

            {/* TAB: CONTATOS */}
            {activeTab === 'contatos' && (
              <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
                <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2"><MessageSquare size={20} className="text-blue-500" /> Links de Contato</h3>
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">E-mail</label>
                    <input type="email" value={content.contacts.email} onChange={(e) => setContent({...content, contacts: {...content.contacts, email: e.target.value}})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="contato@..." />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">URL do LinkedIn</label>
                    <input type="url" value={content.contacts.linkedin} onChange={(e) => setContent({...content, contacts: {...content.contacts, linkedin: e.target.value}})} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" placeholder="https://linkedin.com/in/..." />
                  </div>
                </div>
                <button onClick={() => saveContent(content)} className="w-full bg-blue-500 text-black font-bold py-3 rounded-xl hover:bg-blue-400 transition-colors flex items-center justify-center gap-2">
                  <Check size={20} /> Salvar Contatos
                </button>
              </div>
            )}

          </div>
        )}
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(24, 24, 27, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(16, 185, 129, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(16, 185, 129, 0.5);
        }
      `}</style>
    </motion.div>
  );
}
