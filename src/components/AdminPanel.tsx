import React, { useState, useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { User } from '@supabase/supabase-js';
import { Logo } from './Logo';
import { ClientsAdmin } from './ClientsAdmin';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  LogOut, 
  Check, 
  AlertCircle, 
  Upload, 
  User as UserIcon, 
  BookOpen, 
  MessageSquare, 
  Briefcase, 
  Building2,
  Handshake,
  ArrowLeft,
  ChevronUp,
  ChevronDown,
  RotateCcw
} from 'lucide-react';
import { 
  Project, 
  EducationItem, 
  ExperienceItem, 
  PortfolioContent, 
  DEFAULT_EDUCATION, 
  DEFAULT_EXPERIENCE 
} from '../types/portfolio';

const defaultContent: PortfolioContent = {
  hero_title: "Desenvolvedor de Software",
  hero_subtitle: "Transformando ideias em soluções reais.",
  about_text: "Sou um desenvolvedor apaixonado por tecnologia...",
  profile_image: "",
  education: DEFAULT_EDUCATION,
  contacts: { 
    email: "", 
    linkedin: "", 
  }
};

export function AdminPanel({ onBack, onClose }: { onBack?: () => void; onClose?: () => void }) {
  const handleExit = onBack || onClose || (() => { window.location.href = '/'; });

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingContent, setSavingContent] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [content, setContent] = useState<PortfolioContent>(defaultContent);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loginPassword, setLoginPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'projetos' | 'clientes' | 'geral' | 'experiencias' | 'formacao' | 'contatos'>('experiencias');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingProfile, setUploadingProfile] = useState(false);

  // Form state projects
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState<string>('');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectImage, setProjectImage] = useState('');
  const [projectImages, setProjectImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [projectCategory, setProjectCategory] = useState('');
  const [techInput, setTechInput] = useState('');
  const [projectLink, setProjectLink] = useState('');
  
  // Form state experiences
  const [isEditingExp, setIsEditingExp] = useState(false);
  const [editingExpId, setEditingExpId] = useState<string>('');
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expLocation, setExpLocation] = useState('');
  const [expDescription, setExpDescription] = useState('');
  const [expTechs, setExpTechs] = useState('');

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
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase.from('projects').select('*');
      if (error && error.code !== 'PGRST205') throw error;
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
        const loaded = data as unknown as PortfolioContent;
        const savedExp = loaded.contacts?.experience ?? loaded.experience;
        // If savedExp is an array (even if empty []), use it! Only fallback to DEFAULT if undefined.
        const loadedExp = Array.isArray(savedExp) ? savedExp : DEFAULT_EXPERIENCE;

        setContent({
          ...defaultContent,
          ...loaded,
          id: loaded.id,
          doc_id: loaded.doc_id || 'main',
          experience: loadedExp,
          contacts: {
            ...defaultContent.contacts,
            ...(loaded.contacts || {}),
            experience: loadedExp,
          }
        });
      }
    } catch (err: unknown) {
      console.warn("Conteúdo customizado não carregado: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  const saveContent = async (newContent: PortfolioContent): Promise<boolean> => {
    setSavingContent(true);
    setError(null);
    try {
      const experiencesToSave = Array.isArray(newContent.experience)
        ? newContent.experience
        : (Array.isArray(newContent.contacts?.experience) ? newContent.contacts.experience : []);

      // Structure data matching Postgres content table columns precisely
      const payload: Record<string, any> = {
        doc_id: 'main',
        hero_title: newContent.hero_title || '',
        hero_subtitle: newContent.hero_subtitle || '',
        about_text: newContent.about_text || '',
        profile_image: newContent.profile_image || '',
        education: newContent.education || [],
        contacts: {
          email: newContent.contacts?.email || '',
          linkedin: newContent.contacts?.linkedin || '',
          experience: experiencesToSave,
        }
      };

      if (newContent.id) {
        payload.id = newContent.id;
      }

      // First attempt: UPDATE by doc_id (standard for existing row, matches RLS UPDATE policy)
      let { data, error } = await supabase
        .from('content')
        .update(payload)
        .eq('doc_id', 'main')
        .select()
        .single();

      // If update fails or row wasn't found, try upsert with onConflict 'doc_id'
      if (error) {
        console.warn('Update failed, trying upsert:', error);
        const upsertRes = await supabase
          .from('content')
          .upsert(payload, { onConflict: 'doc_id' })
          .select()
          .single();
        data = upsertRes.data;
        error = upsertRes.error;
      }

      if (error) throw error;

      if (data) {
        const loaded = data as unknown as PortfolioContent;
        const exp = Array.isArray(loaded.contacts?.experience)
          ? loaded.contacts.experience
          : experiencesToSave;

        setContent({
          ...newContent,
          ...loaded,
          id: loaded.id || newContent.id,
          experience: exp,
          contacts: {
            ...newContent.contacts,
            ...(loaded.contacts || {}),
            experience: exp
          }
        });
        showSuccess("Salvo com sucesso no Supabase!");
        return true;
      }
      return false;
    } catch (err: unknown) {
      console.error('Erro ao salvar no Supabase:', err);
      const msg = err instanceof Error ? err.message : String(err);
      setError('Erro ao salvar no Supabase: ' + msg);
      return false;
    } finally {
      setSavingContent(false);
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

  // Projects Helpers
  const resetProjectForm = () => {
    setIsEditingProject(false);
    setCurrentProjectId('');
    setProjectTitle('');
    setProjectDescription('');
    setProjectImage('');
    setProjectImages([]);
    setProjectCategory('');
    setTechInput('');
    setProjectLink('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEditProject = (proj: Project) => {
    setIsEditingProject(true);
    setCurrentProjectId(proj.id);
    setProjectTitle(proj.title);
    setProjectDescription(proj.description);
    setProjectImage(proj.image || '');
    setProjectImages(proj.images || (proj.image ? [proj.image] : []));
    setProjectCategory(proj.category);
    setTechInput(proj.technologies?.join(', ') || '');
    setProjectLink(proj.link || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este projeto?')) {
      try {
        const { error } = await supabase.from('projects').delete().eq('id', id);
        if (error) throw error;
        fetchProjects();
        showSuccess("Projeto deletado com sucesso!");
      } catch (err: unknown) {
        setError('Erro ao deletar: ' + (err instanceof Error ? err.message : String(err)));
      }
    }
  };

  const convertDriveLink = (url: string) => {
    const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/uc?export=view&id=${match[1]}`;
    }
    const matchOpen = url.match(/open\?id=([a-zA-Z0-9_-]+)/);
    if (matchOpen && matchOpen[1]) {
      return `https://drive.google.com/uc?export=view&id=${matchOpen[1]}`;
    }
    return url;
  };

  const handleAddUrl = () => {
    if (!imageUrlInput.trim()) return;
    const finalUrl = convertDriveLink(imageUrlInput.trim());
    setProjectImages(prev => {
      const updated = [...prev, finalUrl];
      if (updated.length > 0 && !projectImage) {
        setProjectImage(updated[0]);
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
      
      setProjectImages(prev => {
        const updated = [...prev, ...newUrls];
        if (updated.length > 0 && !projectImage) {
          setProjectImage(updated[0]);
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

  const removeProjectImage = (indexToRemove: number) => {
    setProjectImages(prev => {
      const updated = prev.filter((_, i) => i !== indexToRemove);
      if (projectImages[indexToRemove] === projectImage) {
        setProjectImage(updated.length > 0 ? updated[0] : '');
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
        title: projectTitle,
        description: projectDescription,
        image: projectImages.length > 0 ? projectImages[0] : projectImage,
        images: projectImages,
        category: projectCategory,
        technologies: techArray,
        link: projectLink,
      };

      if (isEditingProject) {
        const { error } = await supabase.from('projects').update(projectData).eq('id', currentProjectId);
        if (error) throw error;
        showSuccess("Projeto editado com sucesso!");
      } else {
        const { error } = await supabase.from('projects').insert([projectData]);
        if (error) throw error;
        showSuccess("Projeto cadastrado com sucesso!");
      }
      resetProjectForm();
      fetchProjects();
    } catch (err: unknown) {
      setError('Erro ao salvar projeto: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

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

  // Experience Helpers
  const currentExperiences: ExperienceItem[] = Array.isArray(content.experience)
    ? content.experience
    : (Array.isArray(content.contacts?.experience) ? content.contacts.experience : DEFAULT_EXPERIENCE);

  const resetExpForm = () => {
    setIsEditingExp(false);
    setEditingExpId('');
    setExpRole('');
    setExpCompany('');
    setExpPeriod('');
    setExpLocation('');
    setExpDescription('');
    setExpTechs('');
  };

  const handleStartEditExp = (exp: ExperienceItem) => {
    setIsEditingExp(true);
    setEditingExpId(exp.id);
    setExpRole(exp.role);
    setExpCompany(exp.company);
    setExpPeriod(exp.period);
    setExpLocation(exp.location || '');
    setExpDescription(exp.description);
    setExpTechs(exp.technologies ? exp.technologies.join(', ') : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveExpItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expRole.trim() || !expCompany.trim() || !expPeriod.trim()) {
      setError("Por favor, preencha Cargo, Empresa e Período.");
      return;
    }

    const techs = expTechs
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    let updated: ExperienceItem[];

    if (isEditingExp) {
      updated = currentExperiences.map(item => {
        if (item.id === editingExpId) {
          return {
            ...item,
            role: expRole.trim(),
            company: expCompany.trim(),
            period: expPeriod.trim(),
            location: expLocation.trim(),
            description: expDescription.trim(),
            technologies: techs,
          };
        }
        return item;
      });
    } else {
      const newItem: ExperienceItem = {
        id: `exp-${Date.now()}`,
        role: expRole.trim(),
        company: expCompany.trim(),
        period: expPeriod.trim(),
        location: expLocation.trim(),
        description: expDescription.trim(),
        technologies: techs,
      };
      updated = [newItem, ...currentExperiences];
    }

    const newContent = {
      ...content,
      experience: updated,
      contacts: {
        ...content.contacts,
        experience: updated,
      }
    };
    setContent(newContent);
    resetExpForm();
    await saveContent(newContent);
  };

  const handleDeleteExp = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover esta experiência?')) return;
    
    const updated = currentExperiences.filter(item => item.id !== id);
    const newContent = {
      ...content,
      experience: updated,
      contacts: {
        ...content.contacts,
        experience: updated,
      }
    };
    setContent(newContent);
    if (isEditingExp && editingExpId === id) {
      resetExpForm();
    }
    await saveContent(newContent);
  };

  const handleClearAllExp = async () => {
    if (!confirm('Deseja realmente remover todas as experiências da lista e salvar?')) return;
    const newContent = {
      ...content,
      experience: [],
      contacts: {
        ...content.contacts,
        experience: [],
      }
    };
    setContent(newContent);
    resetExpForm();
    await saveContent(newContent);
  };

  const handleRestoreDefaultExp = async () => {
    if (!confirm('Deseja restaurar as sugestões padrão de experiência e salvar?')) return;
    const newContent = {
      ...content,
      experience: DEFAULT_EXPERIENCE,
      contacts: {
        ...content.contacts,
        experience: DEFAULT_EXPERIENCE,
      }
    };
    setContent(newContent);
    resetExpForm();
    await saveContent(newContent);
  };

  const handleMoveExp = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentExperiences.length) return;
    const items = [...currentExperiences];
    const [moved] = items.splice(index, 1);
    items.splice(targetIndex, 0, moved);
    const newContent = {
      ...content,
      experience: items,
      contacts: {
        ...content.contacts,
        experience: items,
      }
    };
    setContent(newContent);
    await saveContent(newContent);
  };

  return (
    <div className="min-h-screen w-full bg-[#080b11] text-[#f4f7f6] flex flex-col font-sans selection:bg-[#2ca596] selection:text-[#080b11] pb-16">
      {/* Top Header Bar for Dedicated Admin Page */}
      <header className="sticky top-0 z-50 w-full bg-[#080b11]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExit}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Voltar para a página inicial do portfólio"
            >
              <ArrowLeft size={16} />
              <span>Voltar ao Portfólio</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
              <span className="font-display font-bold text-sm tracking-tight text-[#f4f7f6]">Mateus Procópio</span>
              <span className="text-[10px] font-mono uppercase bg-[#2ca596]/15 text-[#52c4b6] border border-[#2ca596]/30 px-2 py-0.5 rounded-full">Painel</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Encerrar Sessão</span>
                <span className="sm:hidden">Sair</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-8 flex-1">
        {/* Alerts / Feedback */}
        {!isSupabaseConfigured && (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-3 text-amber-300 text-xs sm:text-sm">
            <AlertCircle size={20} className="shrink-0 text-amber-400" />
            <p>
              Supabase não configurado localmente. Adicione <code className="bg-black/50 px-1.5 py-0.5 rounded font-mono text-amber-200">VITE_SUPABASE_URL</code> e <code className="bg-black/50 px-1.5 py-0.5 rounded font-mono text-amber-200">VITE_SUPABASE_PUBLISHABLE_KEY</code>.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-3 text-red-400 text-sm">
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}
        
        {successMsg && (
          <div className="mb-6 p-4 bg-[#2ca596]/15 border border-[#2ca596]/40 rounded-2xl flex items-center gap-3 text-[#52c4b6] text-sm">
            <Check size={20} className="shrink-0 text-[#52c4b6]" />
            <p className="font-medium">{successMsg}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-24">
            <div className="w-10 h-10 border-3 border-[#2ca596] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-zinc-400 text-sm">Carregando painel...</p>
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto my-12 bg-[#0c1018] border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl text-center">
            <div className="mb-6 flex justify-center">
              <Logo variant="full" size="md" showGlow={false} />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f4f7f6] mb-2">Acesso ao Painel</h1>
            <p className="text-zinc-400 text-xs sm:text-sm mb-8 leading-relaxed">
              Autenticação de administrador para <span className="text-[#52c4b6] font-medium">{ALLOWED_EMAIL}</span>.
            </p>

            <form onSubmit={handleLogin} className="flex flex-col gap-4 text-left">
              <div>
                <label className="block text-xs uppercase text-zinc-400 font-mono tracking-wider mb-2">Senha de Acesso</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3.5 text-white focus:outline-none transition-colors"
                  placeholder="Digite sua senha de administrador"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full mt-2 py-3.5 px-6 bg-[#f4f7f6] hover:bg-[#52c4b6] text-[#080b11] font-semibold text-sm rounded-xl transition-all shadow-lg cursor-pointer active:scale-[0.98]"
              >
                Acessar Painel
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Admin User Info Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0c1018] p-5 sm:p-6 rounded-3xl border border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-[#121824] border border-white/10 flex items-center justify-center text-zinc-300 font-bold text-lg">
                  {user.user_metadata?.avatar_url ? (
                    <img src={user.user_metadata.avatar_url} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <span>{(user.email || 'M')[0].toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#f4f7f6]">
                    {user.user_metadata?.full_name || 'Mateus Procópio'}
                  </h2>
                  <p className="font-mono text-xs text-[#52c4b6]">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="h-2 w-2 rounded-full bg-[#2ca596] animate-pulse" />
                <span className="font-mono text-xs text-zinc-400">Supabase Conectado</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10 scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveTab('projetos')}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'projetos'
                    ? 'bg-[#2ca596] text-[#080b11] shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Briefcase size={16} /> Projetos
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('clientes')}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'clientes'
                    ? 'bg-[#2ca596] text-[#080b11] shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Handshake size={16} /> Clientes
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('geral')}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'geral'
                    ? 'bg-[#2ca596] text-[#080b11] shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <UserIcon size={16} /> Sobre Mim &amp; Hero
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('experiencias')}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'experiencias'
                    ? 'bg-[#2ca596] text-[#080b11] shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <Building2 size={16} /> Onde Trabalhei
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('formacao')}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'formacao'
                    ? 'bg-[#2ca596] text-[#080b11] shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <BookOpen size={16} /> Formação
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('contatos')}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'contatos'
                    ? 'bg-[#2ca596] text-[#080b11] shadow-md'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                <MessageSquare size={16} /> Contatos
              </button>
            </div>

            {/* TAB: EXPERIÊNCIAS (ONDE TRABALHEI) */}
            {activeTab === 'experiencias' && (
              <div className="flex flex-col gap-8">
                {/* Form to Add / Edit Experience */}
                <form onSubmit={handleSaveExpItem} className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#f4f7f6] flex items-center gap-2.5">
                      <Building2 size={20} className="text-[#52c4b6]" />
                      <span>{isEditingExp ? 'Editar Experiência' : 'Cadastrar Onde Trabalhei'}</span>
                    </h3>
                    {isEditingExp && (
                      <button
                        type="button"
                        onClick={resetExpForm}
                        className="text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 transition-colors"
                      >
                        Cancelar Edição
                      </button>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-5 mb-6">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                        Cargo / Função <span className="text-[#52c4b6]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={expRole}
                        onChange={(e) => setExpRole(e.target.value)}
                        className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors"
                        placeholder="Ex: Desenvolvedor Full-Stack"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                        Empresa / Organização <span className="text-[#52c4b6]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={expCompany}
                        onChange={(e) => setExpCompany(e.target.value)}
                        className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors"
                        placeholder="Ex: Uniquebase Software House"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                        Período / Tempo <span className="text-[#52c4b6]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={expPeriod}
                        onChange={(e) => setExpPeriod(e.target.value)}
                        className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors"
                        placeholder="Ex: 2024 — Presente ou Mar 2023 — Dez 2023"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                        Localidade / Modalidade
                      </label>
                      <input
                        type="text"
                        value={expLocation}
                        onChange={(e) => setExpLocation(e.target.value)}
                        className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors"
                        placeholder="Ex: Remoto, Goioerê - PR, Presencial"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                        Descrição das Atividades &amp; Entregas
                      </label>
                      <textarea
                        required
                        value={expDescription}
                        onChange={(e) => setExpDescription(e.target.value)}
                        rows={3}
                        className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors leading-relaxed"
                        placeholder="Descreva as responsabilidades, projetos entregues e contribuições práticas..."
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                        Tecnologias / Competências (separadas por vírgula)
                      </label>
                      <input
                        type="text"
                        value={expTechs}
                        onChange={(e) => setExpTechs(e.target.value)}
                        className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors"
                        placeholder="Ex: React, TypeScript, Node.js, Tailwind CSS, Supabase"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      className="flex-1 bg-[#2ca596] hover:bg-[#52c4b6] text-[#080b11] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98]"
                    >
                      {isEditingExp ? <Check size={18} /> : <Plus size={18} />}
                      <span>{isEditingExp ? 'Salvar Edição na Lista' : 'Adicionar à Lista de Experiências'}</span>
                    </button>
                    {isEditingExp && (
                      <button
                        type="button"
                        onClick={resetExpForm}
                        className="px-6 py-3.5 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 font-semibold rounded-xl border border-white/10 transition-colors"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                {/* List of Registered Experiences */}
                <div className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#f4f7f6]">
                        Experiências Registradas ({currentExperiences.length})
                      </h3>
                      <p className="text-zinc-400 text-xs sm:text-sm">
                        Ordem exibida diretamente na seção "Trajetória &amp; Onde Atuei" do portfólio.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {currentExperiences.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllExp}
                          disabled={savingContent}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                          title="Remover todas as experiências da lista e salvar"
                        >
                          <Trash2 size={14} />
                          <span>Limpar Todas</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRestoreDefaultExp}
                        disabled={savingContent}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/10 text-xs font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                        title="Carregar sugestões padrão"
                      >
                        <RotateCcw size={14} />
                        <span>Restaurar Padrão</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => saveContent(content)}
                        disabled={savingContent}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#f4f7f6] hover:bg-[#52c4b6] text-[#080b11] font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer shadow-md disabled:opacity-50"
                      >
                        {savingContent ? <div className="w-4 h-4 border-2 border-[#080b11] border-t-transparent rounded-full animate-spin" /> : <Check size={16} />}
                        <span>{savingContent ? 'Salvando...' : 'Salvar no Supabase'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {currentExperiences.length === 0 ? (
                      <p className="text-zinc-500 text-center py-12 bg-[#080b11] rounded-2xl border border-white/5">
                        Nenhuma experiência cadastrada ainda.
                      </p>
                    ) : (
                      currentExperiences.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="bg-[#080b11] p-5 sm:p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:border-white/20 transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span className="font-sans font-bold text-base text-[#f4f7f6]">{item.company}</span>
                              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#2ca596]/10 text-[#52c4b6] border border-[#2ca596]/30">
                                {item.period}
                              </span>
                              {item.location && (
                                <span className="text-xs font-mono text-zinc-500">&bull; {item.location}</span>
                              )}
                            </div>
                            <h4 className="font-display font-semibold text-sm sm:text-base text-[#52c4b6] mb-2">{item.role}</h4>
                            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed line-clamp-3 mb-3">{item.description}</p>
                            {item.technologies && item.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {item.technologies.map((t, tIdx) => (
                                  <span key={tIdx} className="font-mono text-[10px] px-2 py-0.5 bg-white/[0.04] text-zinc-400 border border-white/10 rounded">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 self-end md:self-start shrink-0 pt-2 md:pt-0">
                            <button
                              type="button"
                              onClick={() => handleMoveExp(idx, 'up')}
                              disabled={idx === 0}
                              className="p-2 rounded-lg bg-white/[0.04] text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Subir posição"
                            >
                              <ChevronUp size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveExp(idx, 'down')}
                              disabled={idx === currentExperiences.length - 1}
                              className="p-2 rounded-lg bg-white/[0.04] text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                              title="Descer posição"
                            >
                              <ChevronDown size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStartEditExp(item)}
                              className="p-2 rounded-lg bg-[#2ca596]/10 text-[#52c4b6] hover:bg-[#2ca596]/20 transition-colors"
                              title="Editar experiência"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExp(item.id)}
                              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                              title="Deletar experiência"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PROJETOS */}
            {activeTab === 'projetos' && (
              <div className="flex flex-col gap-8">
                <form onSubmit={handleSubmitProject} className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
                  <h3 className="font-display text-lg sm:text-xl font-bold mb-6 text-white flex items-center gap-2">
                    {isEditingProject ? <Edit2 size={20} className="text-[#52c4b6]" /> : <Plus size={20} className="text-[#52c4b6]" />}
                    <span>{isEditingProject ? 'Editar Projeto' : 'Adicionar Novo Projeto'}</span>
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-5 mb-6">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Título do Projeto</label>
                      <input type="text" required value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="Ex: Sistema de Gestão" />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Categoria</label>
                      <input type="text" required value={projectCategory} onChange={(e) => setProjectCategory(e.target.value)} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="Ex: Sistema Web" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Descrição Completa</label>
                      <textarea required value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} rows={4} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors leading-relaxed" placeholder="Descreva os desafios e a solução técnica..." />
                    </div>
                    
                    {/* Imagens com Upload */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Galeria de Imagens</label>
                      <div className="flex flex-col md:flex-row gap-3">
                        <input type="url" value={imageUrlInput} onChange={(e) => setImageUrlInput(e.target.value)} className="flex-1 bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="Cole URL de imagem externa..." />
                        <button type="button" onClick={handleAddUrl} className="px-5 py-3 bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/10 rounded-xl transition-colors font-semibold text-xs sm:text-sm">
                          Adicionar URL
                        </button>
                        <div className="relative">
                          <input type="file" multiple accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" id="file-upload" />
                          <label htmlFor="file-upload" className="cursor-pointer px-5 py-3 bg-[#121824] hover:bg-[#182030] border border-white/15 text-white rounded-xl transition-colors flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm whitespace-nowrap">
                            {uploadingImage ? <div className="w-4 h-4 border-2 border-[#2ca596] border-t-transparent rounded-full animate-spin" /> : <Upload size={16} />}
                            {uploadingImage ? 'Enviando...' : 'Upload de Fotos'}
                          </label>
                        </div>
                      </div>
                      
                      {projectImages.length > 0 && (
                        <div className="mt-4 flex gap-4 flex-wrap">
                          {projectImages.map((imgUrl, idx) => (
                            <div key={idx} className="w-32 h-20 rounded-xl overflow-hidden border border-white/15 relative group">
                              <img src={imgUrl} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                              {idx === 0 && (
                                <div className="absolute top-1 left-1 bg-[#2ca596] text-[#080b11] text-[9px] font-bold px-2 py-0.5 rounded shadow">CAPA</div>
                              )}
                              <button type="button" onClick={() => removeProjectImage(idx)} className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white">
                                <Trash2 size={18} className="text-red-400" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Link do Projeto em Produção</label>
                      <input type="text" value={projectLink} onChange={(e) => setProjectLink(e.target.value)} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="https://..." />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Tecnologias (separadas por vírgula)</label>
                      <input type="text" required value={techInput} onChange={(e) => setTechInput(e.target.value)} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="React, TypeScript, Tailwind..." />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button type="submit" disabled={uploadingImage} className="flex-1 bg-[#2ca596] hover:bg-[#52c4b6] text-[#080b11] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50">
                      <Check size={18} />
                      <span>{isEditingProject ? 'Salvar Alterações' : 'Cadastrar Projeto'}</span>
                    </button>
                    {isEditingProject && (
                      <button type="button" onClick={resetProjectForm} className="px-6 py-3.5 bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 font-semibold rounded-xl border border-white/10 transition-colors">
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                {/* List of projects */}
                <div className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
                  <h3 className="font-display text-lg sm:text-xl font-bold mb-6 text-white">Projetos Cadastrados ({projects.length})</h3>
                  <div className="grid gap-4">
                    {projects.length === 0 ? (
                      <p className="text-zinc-500 text-center py-12 bg-[#080b11] rounded-2xl border border-white/5">Nenhum projeto cadastrado.</p>
                    ) : (
                      projects.map((proj) => (
                        <div key={proj.id} className="flex flex-col sm:flex-row items-center gap-4 bg-[#080b11] p-4 sm:p-5 rounded-2xl border border-white/10 hover:border-white/20 transition-colors">
                          <img src={proj.image} alt={proj.title} className="w-full sm:w-28 h-20 object-cover rounded-xl border border-white/10" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-base text-[#f4f7f6]">{proj.title}</h4>
                            <p className="text-xs font-mono text-[#52c4b6]">{proj.category}</p>
                            <p className="text-xs text-zinc-400 line-clamp-1 mt-1">{proj.technologies?.join(' • ')}</p>
                          </div>
                          <div className="flex gap-2 self-end sm:self-center">
                            <button onClick={() => handleEditProject(proj)} className="p-2.5 bg-[#2ca596]/10 text-[#52c4b6] rounded-xl hover:bg-[#2ca596]/20 transition-colors" title="Editar"><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteProject(proj.id)} className="p-2.5 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors" title="Deletar"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CLIENTES */}
            {activeTab === 'clientes' && (
              <ClientsAdmin onSuccess={showSuccess} onError={setError} />
            )}

            {/* TAB: GERAL */}
            {activeTab === 'geral' && (
              <div className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
                <h3 className="font-display text-lg sm:text-xl font-bold mb-6 text-white flex items-center gap-2">
                  <UserIcon size={20} className="text-[#52c4b6]" />
                  <span>Seção: Sobre Mim e Início</span>
                </h3>
                <div className="grid gap-6 mb-8">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Foto de Perfil</label>
                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                      <input type="url" value={content.profile_image || ''} onChange={(e) => setContent({...content, profile_image: e.target.value})} className="flex-1 w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="URL da foto..." />
                      <div className="relative">
                        <input type="file" accept="image/*" onChange={handleProfileUpload} className="hidden" id="profile-upload" />
                        <label htmlFor="profile-upload" className="cursor-pointer px-5 py-3 bg-[#121824] hover:bg-[#182030] border border-white/15 text-white rounded-xl transition-colors flex items-center gap-2 font-semibold text-xs sm:text-sm whitespace-nowrap">
                          {uploadingProfile ? <div className="w-4 h-4 border-2 border-[#2ca596] border-t-transparent rounded-full animate-spin" /> : <Upload size={16} />}
                          {uploadingProfile ? 'Enviando...' : 'Upload de Foto'}
                        </label>
                      </div>
                    </div>
                    {content.profile_image && (
                      <div className="mt-4 w-24 h-28 rounded-2xl overflow-hidden border border-white/15 relative">
                        <img src={content.profile_image} alt="Preview" className="w-full h-full object-cover object-top" />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Título Principal (Hero)</label>
                    <input type="text" value={content.hero_title} onChange={(e) => setContent({...content, hero_title: e.target.value})} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Subtítulo Principal (Hero)</label>
                    <input type="text" value={content.hero_subtitle} onChange={(e) => setContent({...content, hero_subtitle: e.target.value})} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">Texto "Sobre Mim" (Suporta Markdown)</label>
                    <textarea value={content.about_text} onChange={(e) => setContent({...content, about_text: e.target.value})} rows={6} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors leading-relaxed" />
                  </div>
                </div>
                <button onClick={() => saveContent(content)} disabled={savingContent} className="w-full bg-[#2ca596] hover:bg-[#52c4b6] text-[#080b11] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50">
                  {savingContent ? <div className="w-4 h-4 border-2 border-[#080b11] border-t-transparent rounded-full animate-spin" /> : <Check size={18} />}
                  <span>{savingContent ? 'Salvando...' : 'Salvar Conteúdo no Supabase'}</span>
                </button>
              </div>
            )}

            {/* TAB: FORMAÇÃO */}
            {activeTab === 'formacao' && (
              <div className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <BookOpen size={20} className="text-[#52c4b6]" /> Cursos e Especializações
                  </h3>
                  <button onClick={addEdu} className="px-4 py-2 bg-[#2ca596]/10 text-[#52c4b6] font-bold rounded-xl hover:bg-[#2ca596]/20 transition-colors flex items-center gap-2 text-xs sm:text-sm">
                    <Plus size={16}/> Adicionar Novo
                  </button>
                </div>
                
                <div className="grid gap-6 mb-8">
                  {content.education.map((edu, idx) => (
                    <div key={edu.id || idx} className="p-5 bg-[#080b11] border border-white/10 rounded-2xl relative group">
                      <button onClick={() => removeEdu(idx)} className="absolute top-4 right-4 p-2 bg-red-500/10 text-red-400 rounded-lg opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity" title="Remover"><Trash2 size={16}/></button>
                      <div className="grid md:grid-cols-2 gap-4 pr-8">
                        <div>
                          <label className="block text-xs font-mono text-zinc-400 mb-1">Curso / Posição</label>
                          <input type="text" value={edu.course} onChange={(e) => updateEdu(idx, 'course', e.target.value)} className="w-full bg-[#0c1018] border border-white/10 focus:border-[#2ca596] rounded-xl px-3 py-2 text-sm text-white" placeholder="Ex: Análise e Desenvolvimento de Sistemas" />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-zinc-400 mb-1">Instituição</label>
                          <input type="text" value={edu.school} onChange={(e) => updateEdu(idx, 'school', e.target.value)} className="w-full bg-[#0c1018] border border-white/10 focus:border-[#2ca596] rounded-xl px-3 py-2 text-sm text-white" placeholder="Ex: Faculdade Descomplica" />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-zinc-400 mb-1">Status / Data</label>
                          <input type="text" value={edu.status} onChange={(e) => updateEdu(idx, 'status', e.target.value)} className="w-full bg-[#0c1018] border border-white/10 focus:border-[#2ca596] rounded-xl px-3 py-2 text-sm text-white" placeholder="Ex: Graduação • Em andamento" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-mono text-zinc-400 mb-1">Descrição</label>
                          <textarea value={edu.description} onChange={(e) => updateEdu(idx, 'description', e.target.value)} rows={2} className="w-full bg-[#0c1018] border border-white/10 focus:border-[#2ca596] rounded-xl px-3 py-2 text-sm text-white leading-relaxed" placeholder="Resumo do curso..." />
                        </div>
                      </div>
                    </div>
                  ))}
                  {content.education.length === 0 && <p className="text-zinc-500 text-center py-6">Nenhum curso adicionado.</p>}
                </div>
                
                <button onClick={() => saveContent(content)} disabled={savingContent} className="w-full bg-[#2ca596] hover:bg-[#52c4b6] text-[#080b11] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50">
                  {savingContent ? <div className="w-4 h-4 border-2 border-[#080b11] border-t-transparent rounded-full animate-spin" /> : <Check size={18} />}
                  <span>{savingContent ? 'Salvando...' : 'Salvar Formações no Supabase'}</span>
                </button>
              </div>
            )}

            {/* TAB: CONTATOS */}
            {activeTab === 'contatos' && (
              <div className="bg-[#0c1018] p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl">
                <h3 className="font-display text-lg sm:text-xl font-bold mb-6 text-white flex items-center gap-2">
                  <MessageSquare size={20} className="text-[#52c4b6]" /> Links de Contato
                </h3>
                <div className="grid md:grid-cols-2 gap-5 mb-8">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">E-mail</label>
                    <input type="email" value={content.contacts.email} onChange={(e) => setContent({...content, contacts: {...content.contacts, email: e.target.value}})} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="contato@..." />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">URL do LinkedIn</label>
                    <input type="url" value={content.contacts.linkedin} onChange={(e) => setContent({...content, contacts: {...content.contacts, linkedin: e.target.value}})} className="w-full bg-[#080b11] border border-white/15 focus:border-[#2ca596] rounded-xl px-4 py-3 text-white focus:outline-none transition-colors" placeholder="https://linkedin.com/in/..." />
                  </div>
                </div>
                <button onClick={() => saveContent(content)} disabled={savingContent} className="w-full bg-[#2ca596] hover:bg-[#52c4b6] text-[#080b11] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50">
                  {savingContent ? <div className="w-4 h-4 border-2 border-[#080b11] border-t-transparent rounded-full animate-spin" /> : <Check size={18} />}
                  <span>{savingContent ? 'Salvando...' : 'Salvar Contatos no Supabase'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
