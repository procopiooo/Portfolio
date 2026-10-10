import React, { ReactNode, useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BootSequence } from "./components/BootSequence";
import { NetworkBackground } from "./components/NetworkBackground";
import { ProjectCarousel } from "./components/ProjectCarousel";
import Markdown from "react-markdown";

const AdminPanel = lazy(() => import("./components/AdminPanel").then(m => ({ default: m.AdminPanel })));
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
  Menu,
  X,
  Copy,
  Check,
  FileText,
  Download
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

const WHATSAPP_URL = "https://wa.me/5544933001120?text=Ol%C3%A1%20Mateus!%20Vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto.";

const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: "1",
    course: "Análise e Desenvolvimento de Sistemas",
    school: "Faculdade Descomplica",
    status: "Graduação • Em andamento",
    description: "Foco em arquitetura de software, desenvolvimento full-stack ágil e computação em nuvem."
  },
  {
    id: "2",
    course: "Analista de Redes",
    school: "Forum Telecom",
    status: "Especialização • Em andamento",
    description: "Especialista em Redes, Mikrotik e Linux, focado em infraestrutura crítica, segurança e conectividade de alta escala."
  },
  {
    id: "3",
    course: "Zabbix 7 + Grafana",
    school: "Observabilidade & Monitoramento",
    status: "Certificação • Em andamento",
    description: "Implementação de monitoramento em tempo real, dashboards proativos e observabilidade de infraestrutura."
  },
  {
    id: "4",
    course: "Servidores & Virtualização Proxmox",
    school: "Virtualização & Alta Disponibilidade",
    status: "Infraestrutura • Em andamento",
    description: "Gestão de clusters e ambientes virtualizados com Proxmox VE, pfSense, Ubuntu Server, containers e storage."
  }
];

import { supabase } from './lib/supabase';

export default function App() {
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [bootComplete, setBootComplete] = useState(() => {
    try {
      return sessionStorage.getItem('portfolio_booted') === 'true';
    } catch {
      return false;
    }
  });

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
      const isPast = window.scrollY > 80;
      setScrolled(isPast);
      if (!isPast) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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

  const educationItems = (content?.education && content.education.length > 0) 
    ? content.education 
    : DEFAULT_EDUCATION;

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-cyan-500/30 selection:text-cyan-200 font-sans antialiased overflow-x-clip w-full">
      {!bootComplete && (
        <BootSequence onComplete={() => {
          setBootComplete(true);
          try {
            sessionStorage.setItem('portfolio_booted', 'true');
          } catch {
            // Ignore
          }
        }} />
      )}
      {showAdmin && (
        <Suspense fallback={null}>
          <AdminPanel onClose={() => setShowAdmin(false)} />
        </Suspense>
      )}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="w-full"
      >
        {/* Background Glows */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full"></div>
        </div>

        {/* Full Centered Navigation (Visible only when at the top of the page) */}
        <AnimatePresence>
          {!scrolled && (
            <motion.div 
              key="main-centered-nav-wrapper"
              initial={{ x: "-45vw", opacity: 0, scale: 0.88 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ 
                x: "-55vw", 
                opacity: 0, 
                scale: 0.82, 
                transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } 
              }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "left center" }}
              className="fixed top-4 md:top-6 left-0 right-0 z-50 flex justify-center pointer-events-none px-3 sm:px-4"
            >
              <nav className="pointer-events-auto w-full max-w-5xl">
                <div className="rounded-2xl md:rounded-full px-2.5 sm:px-4 md:px-6 py-2 sm:py-3 flex items-center justify-between border bg-[#050505]/75 md:bg-black/45 backdrop-blur-xl border-white/10 md:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] md:shadow-none transition-all duration-300">
                  <div className="flex items-center gap-2 mx-auto md:mx-0">
                    <motion.button 
                      onClick={(e) => handleNavClick(e, "hero")}
                      whileHover={{ scale: 1.05 }}
                      aria-label="Ir para o topo"
                      className="flex items-center gap-2.5 group cursor-pointer"
                    >
                      <img 
                        src="/Logo.png" 
                        alt="Mateus Procópio Logo" 
                        className="w-7 h-7 md:w-8 md:h-8 rounded-lg object-cover border border-cyan-500/30 group-hover:border-cyan-400 transition-colors shadow-[0_0_12px_rgba(6,182,212,0.25)]" 
                      />
                      <span className="font-display font-bold text-base md:text-lg text-white tracking-wider uppercase hidden sm:inline-block">
                        Mateus <span className="text-cyan-400">Procópio</span>
                      </span>
                    </motion.button>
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
                      href="/curriculo-mateus-procopio.pdf"
                      download="Curriculo-Mateus-Procopio.pdf"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      aria-label="Baixar Currículo em PDF"
                      className="hidden lg:flex shrink-0 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full items-center gap-1.5 transition-all"
                    >
                      <Download size={13} className="text-cyan-400" />
                      <span>CV</span>
                    </motion.a>

                    <motion.a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      aria-label="Agendar conversa no WhatsApp"
                      className="ml-2 hidden md:flex shrink-0 px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full items-center gap-2 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all"
                    >
                      AGENDAR CONVERSA
                    </motion.a>
                  </div>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Left Menu Button (Appears smoothly when scrolling down) */}
        <AnimatePresence>
          {scrolled && (
            <motion.div
              key="left-menu-trigger-wrapper"
              initial={{ x: -80, opacity: 0, scale: 0.75 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: -80, opacity: 0, scale: 0.75 }}
              transition={{ 
                type: "spring", 
                stiffness: 380, 
                damping: 26,
                delay: 0.05
              }}
              className="fixed left-4 sm:left-6 top-4 md:top-6 z-50 flex items-center"
            >
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={isMenuOpen}
                className={`group flex items-center gap-2 p-2 sm:p-2.5 rounded-2xl border transition-all duration-300 backdrop-blur-2xl select-none ${
                  isMenuOpen
                    ? "bg-cyan-950/90 border-cyan-400 text-cyan-300 shadow-[0_0_25px_rgba(6,182,212,0.4)]"
                    : "bg-[#080d16]/85 hover:bg-[#080d16]/95 border-cyan-500/30 hover:border-cyan-400/60 text-zinc-200 hover:text-white shadow-[0_8px_30px_rgba(0,0,0,0.7),0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.8),0_0_25px_rgba(6,182,212,0.3)]"
                }`}
              >
                <img 
                  src="/Logo.png" 
                  alt="MP" 
                  className="w-6 h-6 rounded-md object-cover border border-cyan-500/30 group-hover:border-cyan-400 transition-colors shrink-0" 
                />
                <div className="flex items-center justify-center pr-1 text-cyan-400">
                  <AnimatePresence mode="wait" initial={false}>
                    {isMenuOpen ? (
                      <motion.div
                        key="close-icon"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="text-cyan-300"
                      >
                        <X size={18} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="menu-icon"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Menu size={18} className="text-cyan-400" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Flyout Navigation Menu */}
        <AnimatePresence>
          {scrolled && isMenuOpen && (
            <>
              {/* Dimmed backdrop for dismissal on outside click */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setIsMenuOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              />

              <motion.div
                initial={{ opacity: 0, x: -70, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -70, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                drag="x"
                dragConstraints={{ left: -140, right: 0 }}
                dragElastic={{ left: 0.15, right: 0.05 }}
                onDragEnd={(_e, info) => {
                  if (info.offset.x < -40 || info.velocity.x < -200) {
                    setIsMenuOpen(false);
                  }
                }}
                className="fixed left-4 sm:left-6 top-16 md:top-20 z-50 w-[240px] sm:w-64 p-3 rounded-2xl sm:rounded-3xl bg-[#080d16]/95 border border-cyan-500/30 backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(6,182,212,0.25)] flex flex-col gap-2 cursor-grab active:cursor-grabbing"
              >
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={(e) => {
                        handleNavClick(e, item.id);
                        setIsMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-medium flex items-center justify-between transition-all group ${
                        activeSection === item.id
                          ? "bg-cyan-500/20 text-white border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                          : "text-zinc-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <ChevronRight size={14} className={activeSection === item.id ? "text-cyan-400" : "text-zinc-600 group-hover:text-zinc-400"} />
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-2 mt-1 border-t border-white/10 flex flex-col gap-2">
                  <a
                    href="/curriculo-mateus-procopio.pdf"
                    download="Curriculo-Mateus-Procopio.pdf"
                    aria-label="Baixar Currículo em formato PDF"
                    className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 hover:text-white font-medium text-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <Download size={14} className="text-cyan-400" />
                    <span>Baixar Currículo (PDF)</span>
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Agendar conversa no WhatsApp"
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:brightness-110 transition-all uppercase tracking-wider"
                  >
                    <span>Agendar Conversa</span>
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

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
            className="flex flex-row items-center justify-center gap-2.5 sm:gap-4 md:gap-6 px-3 sm:px-0 max-w-sm sm:max-w-none mx-auto w-full sm:w-auto"
          >
            <motion.a 
              href={WHATSAPP_URL} 
              target="_blank" 
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Falar no WhatsApp com Mateus Procópio"
              className="group flex-1 sm:flex-none justify-center px-4 sm:px-8 py-3.5 sm:py-4 md:py-5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl md:rounded-2xl font-bold flex items-center gap-2 transition-all shadow-[0_0_30px_rgba(6,182,212,0.3)] md:shadow-[0_0_40px_rgba(6,182,212,0.2)] hover:shadow-[0_0_60px_rgba(6,182,212,0.4)] text-xs sm:text-sm md:text-base uppercase tracking-wider text-center break-words shrink-0"
            >
              Falar no WhatsApp <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform shrink-0" />
            </motion.a>
            <motion.a 
              href="/curriculo-mateus-procopio.pdf" 
              download="Curriculo-Mateus-Procopio.pdf"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Baixar Currículo de Mateus Procópio em PDF"
              className="group flex-1 sm:flex-none justify-center px-4 sm:px-6 py-3.5 sm:py-4 md:py-5 bg-zinc-900/90 hover:bg-zinc-800/90 border border-cyan-500/30 hover:border-cyan-400 text-zinc-100 rounded-xl md:rounded-2xl font-bold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(0,0,0,0.4)] text-xs sm:text-sm md:text-base uppercase tracking-wider text-center shrink-0 cursor-pointer"
            >
              <FileText size={18} className="text-cyan-400 shrink-0 group-hover:scale-110 transition-transform" />
              <span>Baixar CV</span>
            </motion.a>
            <motion.a 
              whileHover={{ y: -2, scale: 1.05 }} 
              whileTap={{ scale: 0.95 }} 
              href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="shrink-0 flex justify-center items-center p-3.5 sm:p-4 md:p-5 bg-zinc-900/80 md:bg-zinc-900/50 border border-white/10 md:border-white/5 rounded-xl md:rounded-2xl hover:border-cyan-500/50 hover:text-cyan-400 transition-all backdrop-blur-md md:backdrop-blur-sm hover:brightness-110" 
              aria-label="Perfil do LinkedIn"
            >
              <Linkedin size={22} />
            </motion.a>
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
            
            {/* Structured Technical Stacks */}
            <div className="mt-8 sm:mt-10 space-y-3.5 w-full">
              {/* Domain 1: Infra & Networks */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/40 border border-cyan-500/20 backdrop-blur-sm hover:border-cyan-500/40 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <Server size={16} className="text-cyan-400" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                    Infraestrutura, Redes & Servidores
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {[
                    "MikroTik RouterOS",
                    "Linux (Ubuntu/Debian)",
                    "Proxmox VE",
                    "Zabbix 7",
                    "Grafana",
                    "Docker",
                    "pfSense Firewall",
                    "VLANs & Roteamento"
                  ].map((tech) => (
                    <span 
                      key={tech} 
                      className="px-2.5 sm:px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[11px] sm:text-xs font-medium hover:border-cyan-400/60 hover:bg-cyan-500/20 transition-all cursor-default"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Domain 2: Full-Stack Engineering */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/40 border border-blue-500/20 backdrop-blur-sm hover:border-blue-500/40 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <Terminal size={16} className="text-blue-400" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-blue-300">
                    Engenharia de Software Full-Stack
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {[
                    "React.js",
                    "TypeScript",
                    "Node.js",
                    "Tailwind CSS",
                    "Supabase & PostgreSQL",
                    "REST APIs",
                    "Git & GitHub",
                    "AI Integrations"
                  ].map((tech) => (
                    <span 
                      key={tech} 
                      className="px-2.5 sm:px-3 py-1 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-300 text-[11px] sm:text-xs font-medium hover:border-blue-400/60 hover:bg-blue-500/20 transition-all cursor-default"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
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
              <div className="aspect-[4/5] rounded-3xl sm:rounded-[3rem] overflow-hidden border border-white/10 bg-zinc-900 group relative flex items-center justify-center">
                {content?.profile_image ? (
                  <img 
                    src={content.profile_image} 
                    alt="Mateus Procopio" 
                    className="w-full h-full object-cover object-top transition-all duration-1000 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-zinc-900 via-zinc-950 to-[#080d16] text-center select-none">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-6 text-cyan-400 font-display font-black text-3xl sm:text-4xl shadow-[0_0_35px_rgba(6,182,212,0.2)]">
                      MP
                    </div>
                    <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[10px] tracking-widest uppercase mb-2">
                      Full-Stack & Infra TI
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-white tracking-wide uppercase">
                      Mateus Procópio
                    </h3>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity pointer-events-none"></div>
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
          {educationItems.map((item, index) => {
            const isCyan = index % 2 === 0;
            const IconComponent = index % 4 === 0 
              ? GraduationCap 
              : index % 4 === 1 
                ? Cpu 
                : index % 4 === 2 
                  ? Activity 
                  : Layers;

            return (
              <motion.div 
                key={item.id || index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{ y: -6 }}
                className={`group p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 ${
                  isCyan ? 'hover:border-cyan-500/30 hover:shadow-[0_8px_30px_rgba(6,182,212,0.05)]' : 'hover:border-blue-500/30 hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)]'
                } transition-all relative overflow-hidden cursor-default block min-w-0`}
              >
                <div className="relative z-10">
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 ${
                    isCyan ? 'bg-cyan-500/10 group-hover:bg-cyan-500 group-hover:text-black' : 'bg-blue-500/10 group-hover:bg-blue-500 group-hover:text-black'
                  } rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 md:mb-8 transition-all duration-500`}>
                    <IconComponent size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" />
                  </div>
                  <span className={`${isCyan ? 'text-cyan-500' : 'text-blue-500'} font-mono text-[10px] md:text-xs mb-1.5 sm:mb-2 block uppercase tracking-wider`}>
                    {item.status ? (item.status.includes('•') ? item.status.split('•')[0].trim() : 'Formação') : 'Formação'}
                  </span>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-1.5 sm:mb-2 break-words">{item.course}</h3>
                  <p className={`${isCyan ? 'text-cyan-300' : 'text-blue-400'} font-medium mb-1 text-xs md:text-sm`}>
                    {item.status ? (item.status.includes('•') ? item.status.split('•')[1].trim() : item.status) : 'Em andamento'}
                  </p>
                  <p className="text-zinc-300 font-medium mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm">{item.school}</p>
                  <p className="text-zinc-500 leading-relaxed font-light text-xs sm:text-sm break-words">
                    {item.description}
                  </p>
                </div>
                <div className="absolute top-0 right-0 p-4 sm:p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                  <IconComponent size={80} className="sm:w-[100px] sm:h-[100px] md:w-[120px] md:h-[120px]" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </Section>

      {/* Projects Section */}
      <section id="projetos" className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto w-full box-border relative">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col mb-8 sm:mb-14 px-2 sm:px-0"
        >
          <div className="flex items-center gap-3 mb-3 sm:mb-4">
            <span className="w-8 h-px bg-cyan-500"></span>
            <span className="text-cyan-500 font-mono text-xs sm:text-sm tracking-widest uppercase block">Portfolio & Cases</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl break-words font-black tracking-tight">Projetos Recentes</h2>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-md font-light leading-relaxed">
              Role para baixo para explorar cada projeto, arquitetura e tecnologias aplicadas.
            </p>
          </div>
        </motion.div>

        <ProjectCarousel />
      </section>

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
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Entrar em contato via WhatsApp com Mateus Procópio"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="group relative w-full sm:w-auto px-6 sm:px-12 py-4 sm:py-5 md:py-6 bg-white text-black rounded-xl sm:rounded-2xl md:rounded-[2rem] font-black text-xs sm:text-sm md:text-xl flex items-center justify-center gap-3 md:gap-4 overflow-hidden shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(6,182,212,0.3)] transition-shadow text-center break-words"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative z-10 flex items-center gap-2 sm:gap-3 md:gap-4 group-hover:text-white transition-colors tracking-wider">
                 WHATSAPP
              </span>
            </motion.a>
            
            <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8 mt-2 md:mt-4 w-full px-2">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(content?.contacts?.email || "mateus22rodrigues@gmail.com");
                  setCopiedEmail(true);
                  setTimeout(() => setCopiedEmail(false), 2500);
                }} 
                className="flex items-center gap-2 text-zinc-400 hover:text-white transition-all font-mono text-[10px] sm:text-xs md:text-sm tracking-widest uppercase hover:brightness-125 break-words group cursor-pointer"
                title="Copiar e-mail"
                aria-label="Copiar endereço de e-mail de Mateus Procópio"
              >
                {copiedEmail ? (
                  <>
                    <Check size={16} className="text-green-400 shrink-0 md:w-[18px] md:h-[18px]" />
                    <span className="text-green-400 font-bold">Copiado! ✓</span>
                  </>
                ) : (
                  <>
                    <Mail size={16} className="text-cyan-500 shrink-0 md:w-[18px] md:h-[18px]" />
                    <span>Email: {content?.contacts?.email || "mateus22rodrigues@gmail.com"}</span>
                    <Copy size={13} className="text-zinc-500 group-hover:text-cyan-400 transition-colors ml-0.5" />
                  </>
                )}
              </button>
              <motion.a 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} 
                target="_blank" 
                rel="noopener noreferrer" 
                aria-label="Perfil do LinkedIn"
                className="flex items-center gap-2 text-zinc-400 hover:text-white transition-all font-mono text-[10px] sm:text-xs md:text-sm tracking-widest uppercase hover:brightness-125 break-words"
              >
                <Linkedin size={16} className="text-cyan-500 shrink-0 md:w-[18px] md:h-[18px]" /> <span className="break-all sm:break-normal">LinkedIn</span>
              </motion.a>
              <motion.a 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                href="/curriculo-mateus-procopio.pdf" 
                download="Curriculo-Mateus-Procopio.pdf" 
                aria-label="Baixar Currículo em formato PDF" 
                className="flex items-center gap-2 text-zinc-400 hover:text-cyan-400 transition-all font-mono text-[10px] sm:text-xs md:text-sm tracking-widest uppercase hover:brightness-125 break-words"
              >
                <Download size={16} className="text-cyan-500 shrink-0 md:w-[18px] md:h-[18px]" /> 
                <span className="break-all sm:break-normal">Currículo (PDF)</span>
              </motion.a>
            </div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="py-12 sm:py-20 border-t border-white/5 text-center relative w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8 w-full">
          <div className="flex items-center gap-3">
            <img 
              src="/Logo.png" 
              alt="Mateus Procópio Logo" 
              className="w-10 h-10 rounded-xl object-cover border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)] shrink-0" 
            />
            <div className="flex flex-col text-left">
              <span className="font-display font-bold text-lg sm:text-xl text-white tracking-wider uppercase">
                Mateus <span className="text-cyan-400">Procópio</span>
              </span>
              <span className="text-[10px] sm:text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Tecnologia que conecta
              </span>
            </div>
          </div>
          <p className="text-zinc-500 text-[10px] sm:text-xs md:text-sm font-light uppercase tracking-wider px-2 break-words">
            © 2026 MATEUS PROCOPIO. TODOS OS DIREITOS RESERVADOS
            <span 
              onClick={handleAdminTriggerClick} 
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdminTriggerClick();
                }
              }}
              role="button"
              tabIndex={0}
              className="cursor-pointer opacity-10 hover:opacity-100 focus:opacity-100 transition-opacity text-cyan-500 focus:outline-none"
              title="Acesso Admin"
              aria-label="Acesso ao Painel Administrativo"
            >.</span>
          </p>
          <div className="flex gap-6">
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="text-zinc-500 hover:text-white transition-colors" aria-label="Email"><Mail size={20} /></motion.a>
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors" aria-label="LinkedIn"><Linkedin size={20} /></motion.a>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button */}
      <AnimatePresence>
        {scrolled && (
          <motion.button
            key="back-to-top"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Voltar ao topo"
            className="fixed right-4 sm:right-6 bottom-5 sm:bottom-6 z-40 p-3 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800/90 border border-cyan-500/30 hover:border-cyan-400/70 text-cyan-400 shadow-[0_8px_25px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-colors group cursor-pointer"
          >
            <ArrowRight size={18} className="-rotate-90 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
      </motion.div>
    </div>
  );
}
