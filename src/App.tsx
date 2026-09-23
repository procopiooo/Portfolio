import React, { ReactNode, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BootSequence } from "./components/BootSequence";
import { NetworkBackground } from "./components/NetworkBackground";
import { ProjectCarousel } from "./components/ProjectCarousel";
import { AdminPanel } from "./components/AdminPanel";
import { SitemapGenerator } from "./components/SitemapGenerator";
import Markdown from "react-markdown";
import { 
  Linkedin, 
  Mail, 
  ExternalLink, 
  Code2, 
  Server, 
  GraduationCap, 
  ChevronRight,
  Terminal,
  Cpu,
  ArrowRight,
  Sparkles,
  Activity,
  Layers,
  Instagram,
  Github,
  FileCode
} from "lucide-react";

const Section = ({ children, id, className = "", noAnimation = false }: { children: ReactNode, id?: string, className?: string, noAnimation?: boolean }) => {
  if (noAnimation) {
    return (
      <section id={id} className={`py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto w-full box-border overflow-hidden ${className}`}>
        {children}
      </section>
    );
  }
  return (
    <motion.section 
      id={id} 
      className={`py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto w-full box-border overflow-hidden ${className}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
};

const PixelDevTag = () => (
  <motion.div
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.5, delay: 0.5 }}
    className="flex items-center ml-1 gap-1.5"
  >
    <div className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 flex items-center">
      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-tight">INFRA</span>
    </div>
    <div className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 flex items-center">
      <span className="text-[9px] font-bold text-cyan-400 tracking-widest uppercase">
        .DEV
      </span>
    </div>
  </motion.div>
);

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

import { supabase } from './lib/supabase';

export default function App() {
  const name = "Mateus Procopio";
  const fullName = "Mateus Procopio Rodrigues da Silva";
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showSitemap, setShowSitemap] = useState(false);
  const [content, setContent] = useState<PortfolioContent | null>(null);

  useEffect(() => {
    async function fetchContent() {
      try {
        const { data, error } = await supabase.from('content').select('*').eq('doc_id', 'main').single();
        if (error && error.code !== 'PGRST116' && error.code !== 'PGRST205') throw error;
        if (data) {
          setContent(data as unknown as PortfolioContent);
        }
      } catch (err) {
        console.warn("Conteúdo customizado ainda não carregado, usando o padrão.");
      }
    }
    fetchContent();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection Observer to track active section
  useEffect(() => {
    const sections = ["hero", "sobre", "formacao", "projetos", "contato"];
    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -70% 0px",
      threshold: 0
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const navItems = [
    { id: "sobre", label: "Sobre" },
    { id: "formacao", label: "Formação" },
    { id: "projetos", label: "Projetos" },
    { id: "contato", label: "Contato" },
  ];

  const handleNavClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      window.history.pushState(null, "", window.location.pathname);
    }
  };

  const handleAdminTriggerClick = () => {
    if (window.innerWidth >= 1024) { // Desktop only
      setShowAdmin(true);
    } else {
      alert("O painel administrativo está disponível apenas em computadores (Desktop).");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-cyan-500/30 selection:text-cyan-200 font-sans antialiased overflow-x-hidden w-full max-w-[100vw]">
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
      <SitemapGenerator isOpen={showSitemap} onClose={() => setShowSitemap(false)} />
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="w-full overflow-x-hidden"
      >
        {/* Background Glows */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full"></div>
        </div>

        {/* Navigation */}
      <nav className="fixed bottom-4 sm:bottom-6 md:bottom-auto md:top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] sm:w-[92%] max-w-5xl">
        <div className={`rounded-2xl md:rounded-full px-2.5 sm:px-4 md:px-6 py-2 sm:py-3 flex items-center justify-between border transition-all duration-300 ${scrolled ? 'bg-[#050505]/90 backdrop-blur-xl border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)]' : 'bg-[#050505]/70 md:bg-black/40 backdrop-blur-xl border-white/10 md:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] md:shadow-none'}`}>
          <div className="flex items-center gap-2 mx-auto md:mx-0">
            <motion.button 
              onClick={(e) => handleNavClick(e, "hero")}
              whileHover={{ scale: 1.05 }}
              className="font-display font-bold text-2xl text-cyan-500 tracking-widest uppercase hidden md:block"
            >
              MP
            </motion.button>
            <div className="hidden md:block">
              <PixelDevTag />
            </div>
          </div>
          <div className="flex flex-1 md:flex-none justify-between md:justify-end gap-1 sm:gap-2 md:gap-4 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {navItems.map((item) => (
              <button 
                key={item.id}
                onClick={(e) => handleNavClick(e, item.id)} 
                className={`relative shrink-0 px-3 md:px-3 py-2 md:py-1 text-[11px] sm:text-[12px] md:text-sm font-medium transition-all duration-300 rounded-xl md:rounded-full group ${
                  activeSection === item.id 
                    ? "text-white" 
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {item.label}
                <div className={`absolute -bottom-1 left-1/2 w-4 h-0.5 bg-cyan-500 rounded-full transition-all duration-300 -translate-x-1/2 scale-x-0 ${activeSection !== item.id ? 'group-hover:scale-x-100' : ''} hidden md:block`} />
                {activeSection === item.id && (
                  <motion.div 
                    layoutId="activeNav"
                    className="absolute inset-0 bg-cyan-500/20 md:bg-cyan-500/20 border border-cyan-500/40 md:border-cyan-500/30 rounded-xl md:rounded-full -z-10 shadow-[0_0_15px_rgba(6,182,212,0.15)] md:shadow-none"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            ))}
            
            <motion.a
              href="https://wa.me/5544933001120"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="ml-2 hidden md:flex shrink-0 px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full items-center gap-2 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all"
            >
              AGENDAR CONVERSA
            </motion.a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <Section id="hero" className="pt-28 sm:pt-36 md:pt-48 pb-16 md:pb-32 flex flex-col items-center text-center relative min-h-[90vh] md:min-h-screen justify-center w-full px-4 sm:px-6 md:px-12" noAnimation>
        <NetworkBackground />
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0 }}
          className="relative z-10 w-full max-w-5xl mx-auto px-2 sm:px-4 flex flex-col items-center"
        >
          <div className="mb-6 sm:mb-8 w-full text-center flex justify-center px-2">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="px-3 sm:px-4 py-1.5 md:py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 md:border-cyan-500/20 text-cyan-400 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-[0.2em] flex items-center justify-center gap-1.5 sm:gap-2 text-center shadow-[0_0_15px_rgba(6,182,212,0.15)] md:shadow-none max-w-full break-words"
            >
              <Sparkles size={12} className="shrink-0" /> <span className="break-words">STATUS: DISPONÍVEL PARA PROJETOS SELECIONADOS</span>
            </motion.span>
          </div>
          
          <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight mb-6 md:mb-8 bg-gradient-to-b from-white to-zinc-400 md:to-zinc-500 bg-clip-text text-transparent leading-tight md:leading-[1.1] uppercase max-w-5xl mx-auto break-words px-2 w-full">
            <motion.span 
              className="block break-words"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
            >
              Mateus Procopio Rodrigues da Silva
            </motion.span>
            <motion.span 
              className="block text-lg sm:text-3xl md:text-5xl mt-2 md:mt-4 text-cyan-500 break-words"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4, ease: "easeOut" }}
            >
              | FULL-STACK & INFRAESTRUTURA
            </motion.span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
            className="text-sm sm:text-lg md:text-2xl text-zinc-300 max-w-3xl mx-auto mb-8 sm:mb-10 leading-relaxed font-light break-words px-3 sm:px-4 w-full"
          >
            {content?.hero_subtitle || "SOLUÇÕES TECNOLÓGICAS COMPLETAS. DO CÓDIGO À INFRAESTRUTURA DE ALTA DISPONIBILIDADE."}
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6, ease: "easeOut" }}
            className="flex flex-col sm:flex-row w-full sm:w-auto items-center justify-center gap-3 sm:gap-4 md:gap-6 px-4 sm:px-0 max-w-xs sm:max-w-none mx-auto"
          >
            <motion.a 
              href="https://wa.me/5544933001120" 
              target="_blank" 
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="group w-full sm:w-auto justify-center px-6 sm:px-10 py-3.5 sm:py-4 md:py-5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl md:rounded-2xl font-bold flex items-center gap-2 transition-all shadow-[0_0_30px_rgba(6,182,212,0.3)] md:shadow-[0_0_40px_rgba(6,182,212,0.2)] hover:shadow-[0_0_60px_rgba(6,182,212,0.4)] text-xs sm:text-sm md:text-base uppercase tracking-wider text-center break-words"
            >
              Falar no WhatsApp <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform shrink-0" />
            </motion.a>
            <div className="flex w-full sm:w-auto justify-center">
              <motion.a whileHover={{ y: -2, scale: 1.05 }} whileTap={{ scale: 0.95 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto flex justify-center p-3.5 sm:p-4 md:p-5 bg-zinc-900/80 md:bg-zinc-900/50 border border-white/10 md:border-white/5 rounded-xl md:rounded-2xl hover:border-cyan-500/50 hover:text-cyan-400 transition-all backdrop-blur-md md:backdrop-blur-sm hover:brightness-110" aria-label="LinkedIn">
                <Linkedin size={22} />
              </motion.a>
            </div>
          </motion.div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500"
        >
          <span className="text-xs uppercase tracking-widest font-mono">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <ArrowRight size={14} className="rotate-90 text-cyan-500" />
          </motion.div>
        </motion.div>
      </Section>

      {/* About Section */}
      <Section id="sobre" className="relative">
        <div className="grid lg:grid-cols-12 gap-8 md:gap-16 items-center w-full">
          <div className="lg:col-span-7 w-full min-w-0">
            <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-8">
              <div className="h-px w-8 md:w-12 bg-cyan-500/50"></div>
              <span className="text-cyan-500 font-mono text-xs md:text-sm tracking-widest uppercase">Sobre Mim</span>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-8 leading-tight break-words">
              Construindo o futuro da web com <span className="text-cyan-500">precisão</span> e criatividade.
            </h2>
            <div className="text-zinc-400 text-sm sm:text-lg leading-relaxed mb-6 font-light break-words">
              {content?.about_text ? (
                <div className="prose break-words prose-invert prose-blue max-w-none prose-p:text-zinc-400 prose-p:font-light w-full overflow-hidden">
                  <Markdown>{content.about_text}</Markdown>
                </div>
              ) : (
                <>Meu nome é <strong className="text-cyan-400 font-medium">Mateus Procopio Rodrigues da Silva</strong>. Atualmente, estou construindo minha trajetória na área de tecnologia, com maior interesse em <strong className="text-blue-400 font-medium">Infraestrutura, Redes e Desenvolvimento de Sistemas</strong>.</>
              )}
            </div>
            {!content?.about_text && (<p className="text-zinc-400 text-sm sm:text-lg leading-relaxed mb-8 md:mb-10 font-light break-words">
              Tenho experiência prática e conhecimentos em <strong className="text-cyan-400 font-medium">Servidores Linux, MikroTik e Virtualização com Proxmox</strong>, além de estar constantemente aprimorando minhas habilidades por meio de estudos e projetos. Busco unir desenvolvimento e infraestrutura para criar <strong className="text-blue-400 font-medium">soluções eficientes, funcionais e confiáveis</strong>, sempre evoluindo junto às novas tecnologias.
            </p>)}
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 mt-8 sm:mt-12 w-full">
              {[
                { name: "PHP", color: "text-blue-400", bg: "bg-blue-500/10", border: "hover:border-blue-500/30" },
                { name: "Node.js", color: "text-green-500", bg: "bg-green-500/10", border: "hover:border-green-500/30" },
                { name: "TypeScript", color: "text-blue-500", bg: "bg-blue-500/10", border: "hover:border-blue-500/30" },
                { name: "Docker", color: "text-blue-400", bg: "bg-blue-400/10", border: "hover:border-blue-400/30" },
                { name: "Proxmox", color: "text-orange-500", bg: "bg-orange-500/10", border: "hover:border-orange-500/30" },
                { name: "Zabbix", color: "text-red-500", bg: "bg-red-500/10", border: "hover:border-red-500/30" }
              ].map((skill, index) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  key={skill.name} 
                  className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl ${skill.bg} border border-white/5 flex flex-col items-center justify-center gap-2 group ${skill.border} transition-all cursor-default hover:shadow-[0_4px_15px_rgba(6,182,212,0.15)] break-words`}
                >
                  <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-widest ${skill.color} text-center break-words`}>{skill.name}</span>
                </motion.div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mt-6 sm:mt-8 w-full">
              <motion.div whileHover={{ y: -6 }} className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-zinc-900/40 border border-white/5 hover:border-cyan-500/20 transition-all group hover:shadow-[0_8px_30px_rgba(6,182,212,0.05)] cursor-default block min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                  <Terminal className="text-cyan-500" size={20} />
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-1.5 sm:mb-2 break-words">Desenvolvimento</h3>
                <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed break-words">Criação de interfaces modernas e funcionais utilizando as melhores práticas do mercado.</p>
              </motion.div>
              <motion.div whileHover={{ y: -6 }} className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-zinc-900/40 border border-white/5 hover:border-blue-500/20 transition-all group hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-blue-500/10 flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="text-blue-500" size={20} />
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-1.5 sm:mb-2 break-words">No-Code & IA</h3>
                <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed break-words">Uso de Inteligência Artificial para criar projetos e testar ideias de forma muito mais rápida.</p>
              </motion.div>
            </div>
          </div>
          
          <div className="lg:col-span-5 relative w-full min-w-0 mt-8 lg:mt-0 px-2 sm:px-0">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative z-10 mx-auto max-w-sm lg:max-w-none"
            >
              <div className="aspect-[4/5] rounded-3xl sm:rounded-[3rem] overflow-hidden border border-white/10 bg-zinc-900 group">
                <img 
                  src={content?.profile_image || "/profile.png"} 
                  alt="Mateus Procopio" 
                  className="w-full h-full object-cover object-top transition-all duration-1000 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"></div>
              </div>
              
              {/* Floating Badge */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-6 left-2 sm:-bottom-8 sm:-left-8 p-4 sm:p-8 glass rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl max-w-[calc(100%-1rem)] sm:max-w-[220px] backdrop-blur-2xl bg-white/5 break-words"
              >
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-cyan-500 animate-pulse"></div>
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-cyan-400">Status</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-zinc-200 leading-snug italic break-words">
                  "Transformando desafios em soluções escaláveis."
                </p>
              </motion.div>
            </motion.div>
            
            {/* Decorative circles */}
            <div className="absolute -top-12 -right-12 w-48 sm:w-64 h-48 sm:h-64 bg-cyan-500/5 blur-[80px] rounded-full -z-10 pointer-events-none"></div>
          </div>
        </div>
      </Section>

      {/* Education Section */}
      <Section id="formacao" className="relative">
        <div className="text-center mb-12 sm:mb-20 px-2 sm:px-0">
          <span className="text-cyan-500 font-mono text-xs sm:text-sm tracking-widest uppercase mb-3 sm:mb-4 block">Trajetória</span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl break-words font-black tracking-tight">Formação Acadêmica</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4 sm:gap-8 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0 }}
            whileHover={{ y: -6 }}
            className="group p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-cyan-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(6,182,212,0.05)] cursor-default block min-w-0"
          >
            <div className="relative z-10">
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-cyan-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 md:mb-8 group-hover:bg-cyan-500 group-hover:text-black transition-all duration-500">
                <GraduationCap size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" />
              </div>
              <span className="text-cyan-500 font-mono text-[10px] md:text-xs mb-1.5 sm:mb-2 block uppercase tracking-wider">Graduação</span>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1.5 sm:mb-2 break-words">Análise e Desenvolvimento de Sistemas</h3>
              <p className="text-cyan-300 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-zinc-300 font-medium mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm">Faculdade Descomplica</p>
              <p className="text-zinc-500 leading-relaxed font-light text-xs sm:text-sm break-words">
                Foco em arquitetura de sistemas, desenvolvimento ágil e tecnologias emergentes do ecossistema de software.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-4 sm:p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <GraduationCap size={80} className="sm:w-[100px] sm:h-[100px] md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -6 }}
            className="group p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block min-w-0"
          >
            <div className="relative z-10">
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-blue-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 md:mb-8 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500">
                <Cpu size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" />
              </div>
              <span className="text-blue-500 font-mono text-[10px] md:text-xs mb-1.5 sm:mb-2 block uppercase tracking-wider">Especialização</span>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1.5 sm:mb-2 break-words">Analista de Redes</h3>
              <p className="text-blue-400 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-blue-300 font-medium mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm">Forum Telecom</p>
              <p className="text-zinc-500 leading-relaxed font-light text-xs sm:text-sm break-words">
                Especialista em Redes, Mikrotik e Linux, focado em infraestrutura crítica e conectividade.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-4 sm:p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <Server size={80} className="sm:w-[100px] sm:h-[100px] md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -6 }}
            className="group p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-cyan-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(6,182,212,0.05)] cursor-default block min-w-0"
          >
            <div className="relative z-10">
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-cyan-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 md:mb-8 group-hover:bg-cyan-500 group-hover:text-black transition-all duration-500">
                <Activity size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" />
              </div>
              <span className="text-cyan-500 font-mono text-[10px] md:text-xs mb-1.5 sm:mb-2 block uppercase tracking-wider">Monitoramento</span>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1.5 sm:mb-2 break-words">Zabbix 7 + Grafana</h3>
              <p className="text-cyan-400 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-cyan-300 font-medium mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm">Observabilidade</p>
              <p className="text-zinc-500 leading-relaxed font-light text-xs sm:text-sm break-words">
                Implementação de dashboards avançados e monitoramento de infraestrutura em tempo real para alta disponibilidade.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-4 sm:p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <Activity size={80} className="sm:w-[100px] sm:h-[100px] md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ y: -6 }}
            className="group p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block min-w-0"
          >
            <div className="relative z-10">
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-blue-500/10 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 md:mb-8 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500">
                <Layers size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" />
              </div>
              <span className="text-blue-500 font-mono text-[10px] md:text-xs mb-1.5 sm:mb-2 block uppercase tracking-wider">Infraestrutura</span>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1.5 sm:mb-2 break-words">Servidores e Proxmox</h3>
              <p className="text-blue-400 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-blue-300 font-medium mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm">Virtualização</p>
              <p className="text-zinc-500 leading-relaxed font-light text-xs sm:text-sm break-words">
                Gestão de ambientes virtualizados com Proxmox, incluindo ownCloud, Speedtest, pfSense e instalação de Ubuntu Server.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-4 sm:p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <Layers size={80} className="sm:w-[100px] sm:h-[100px] md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>
        </div>
      </Section>

      {/* Projects Section */}
      <Section id="projetos" className="relative w-full max-w-[100vw] overflow-hidden px-4 sm:px-6 md:px-12">
        <div className="flex flex-col mb-8 sm:mb-12 px-2 sm:px-0">
          <span className="text-cyan-500 font-mono text-xs sm:text-sm tracking-widest uppercase mb-3 sm:mb-4 block">Portfolio</span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl break-words font-black tracking-tight">Projetos Recentes</h2>
        </div>

        <ProjectCarousel />
      </Section>

      {/* Contact Section */}
      <Section id="contato" className="relative overflow-hidden rounded-3xl md:rounded-[4rem] bg-zinc-900/50 border border-white/5 my-8 sm:my-12 md:my-20 px-4 sm:px-8 md:px-12">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-full h-full bg-cyan-500/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl mx-auto text-center py-8 sm:py-10 md:py-12 px-2 sm:px-4 w-full">
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl break-words font-black mb-6 sm:mb-8 md:mb-10 tracking-tighter leading-tight uppercase">
            Vamos <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500">Conversar</span>
          </h2>
          
          <div className="flex flex-col items-center gap-5 sm:gap-6 md:gap-8 w-full max-w-sm mx-auto md:max-w-none">
            <motion.a 
              href="https://wa.me/5544933001120"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="group relative w-full sm:w-auto px-6 sm:px-12 py-4 sm:py-5 md:py-6 bg-white text-black rounded-xl sm:rounded-2xl md:rounded-[2rem] font-black text-xs sm:text-sm md:text-xl flex items-center justify-center gap-3 md:gap-4 overflow-hidden shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(6,182,212,0.3)] transition-shadow text-center break-words"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative z-10 flex items-center gap-2 sm:gap-3 md:gap-4 group-hover:text-white transition-colors tracking-wider">
                 WHATSAPP
              </span>
            </motion.a>
            
            <div className="flex flex-wrap justify-center gap-4 sm:gap-8 mt-2 md:mt-4 w-full px-2">
              <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="flex items-center gap-2 text-zinc-400 hover:text-white transition-all font-mono text-[10px] sm:text-xs md:text-sm tracking-widest uppercase hover:brightness-125 break-words">
                <Mail size={16} className="text-cyan-500 shrink-0 md:w-[18px] md:h-[18px]" /> <span className="break-all sm:break-normal">Email</span>
              </motion.a>
              <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-all font-mono text-[10px] sm:text-xs md:text-sm tracking-widest uppercase hover:brightness-125 break-words">
                <Linkedin size={16} className="text-cyan-500 shrink-0 md:w-[18px] md:h-[18px]" /> <span className="break-all sm:break-normal">LinkedIn</span>
              </motion.a>
            </div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="py-12 sm:py-20 border-t border-white/5 text-center relative w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8 w-full">
          <div className="font-display font-bold text-2xl sm:text-3xl text-zinc-300 uppercase tracking-widest">
            MP
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
            <p className="text-zinc-500 text-[10px] sm:text-xs md:text-sm font-light uppercase tracking-wider px-2 break-words">
              © 2026 MATEUS PROCOPIO. TODOS OS DIREITOS RESERVADOS
              <span 
                onClick={handleAdminTriggerClick} 
                className="cursor-pointer opacity-10 hover:opacity-100 transition-opacity text-cyan-500"
                title="Acesso Admin"
              >.</span>
            </p>
            <button
              onClick={() => setShowSitemap(true)}
              className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-cyan-400 font-mono text-[10px] sm:text-xs tracking-wider uppercase transition-colors px-2.5 py-1 rounded-lg hover:bg-white/5 border border-transparent hover:border-cyan-500/20"
              title="Gerar e inspecionar sitemap.xml para indexação no Google"
            >
              <FileCode size={13} className="text-cyan-500 shrink-0" />
              <span>Sitemap.xml</span>
            </button>
          </div>
          <div className="flex gap-6">
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="text-zinc-500 hover:text-white transition-colors" aria-label="Email"><Mail size={20} /></motion.a>
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors" aria-label="LinkedIn"><Linkedin size={20} /></motion.a>
          </div>
        </div>
      </footer>
      </motion.div>
    </div>
  );
}
