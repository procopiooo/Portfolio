import React, { ReactNode, useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { NetworkBackground } from "./components/NetworkBackground";
import { ProjectCarousel } from "./components/ProjectCarousel";
import Markdown from "react-markdown";
import { supabase } from "./lib/supabase";

const AdminPanel = lazy(() => import("./components/AdminPanel").then(m => ({ default: m.AdminPanel })));
import { 
  Linkedin, 
  Mail, 
  Server, 
  GraduationCap, 
  ChevronRight,
  Terminal,
  Cpu,
  ArrowRight,
  Activity,
  Layers,
  Menu,
  X,
  Copy,
  Check,
  Download,
  Network
} from "lucide-react";

const Section = ({ children, id, className = "", noAnimation = false }: { children: ReactNode, id?: string, className?: string, noAnimation?: boolean }) => {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  if (noAnimation || prefersReducedMotion || isMobile) {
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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
};

/* Vector recreation of the official MP Monogram from public/Logo.png (Metallic Silver M -> Teal-Emerald P) */
const BrandMonogram = ({ className = "w-8 h-6" }: { className?: string }) => (
  <svg
    viewBox="0 0 120 76"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="mpSilverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#DDE3E2" />
        <stop offset="100%" stopColor="#AEB8B6" />
      </linearGradient>
      <linearGradient id="mpBridgeGrad" x1="15%" y1="85%" x2="95%" y2="15%">
        <stop offset="0%" stopColor="#D4DCDB" />
        <stop offset="45%" stopColor="#52C4B6" />
        <stop offset="100%" stopColor="#2CA596" />
      </linearGradient>
      <linearGradient id="mpTealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#52C4B6" />
        <stop offset="50%" stopColor="#2CA596" />
        <stop offset="100%" stopColor="#156D62" />
      </linearGradient>
    </defs>
    {/* Left stem and descending stroke of M (Metallic Silver) */}
    <path
      d="M 8 68 L 8 8 L 54 54 L 46 62 L 19 35 L 19 68 Z"
      fill="url(#mpSilverGrad)"
    />
    {/* Ascending diagonal of M into horizontal bar of P (Silver-to-Teal transition) */}
    <path
      d="M 49 47 L 72 22 L 96 22 C 107 22 114 29 114 38 C 114 47 107 54 96 54 L 71 54 L 71 68 L 60 68 L 60 47 L 64 43 L 95 43 C 100 43 103 41 103 38 C 103 35 100 33 95 33 L 76 33 L 57 54 Z"
      fill="url(#mpBridgeGrad)"
    />
    {/* P loop & vertical stem overlay (Teal-Emerald) */}
    <path
      d="M 72 22 L 96 22 C 107 22 114 29 114 38 C 114 47 107 54 96 54 L 71 54 L 71 68 L 60 68 L 60 47 L 64 43 L 95 43 C 100 43 103 41 103 38 C 103 35 100 33 95 33 L 76 33 Z"
      fill="url(#mpTealGrad)"
      opacity="0.9"
    />
  </svg>
);

const PixelDevTag = () => (
  <div className="flex items-center ml-1 gap-1.5">
    <div className="px-2 py-0.5 rounded-md bg-[#2ca596]/15 border border-[#2ca596]/35 flex items-center">
      <span className="text-[9px] font-bold text-[#52c4b6] tracking-widest uppercase">
        .DEV
      </span>
    </div>
    <div className="px-2 py-0.5 rounded-md bg-zinc-200/10 border border-zinc-300/25 flex items-center">
      <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-tight">ADS</span>
    </div>
  </div>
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
    description: "Foco em análise e projeto de sistemas, desenvolvimento web full-stack, modelagem de bancos de dados relacionais e boas práticas de software."
  },
  {
    id: "2",
    course: "Redes & Telecomunicações",
    school: "Forum Telecom",
    status: "Capacitação • Em andamento",
    description: "Base prática em fundamentos de redes, roteamento com MikroTik RouterOS e Linux, configuração de equipamentos e conectividade."
  },
  {
    id: "3",
    course: "Zabbix 7 + Grafana",
    school: "Monitoramento de Ativos",
    status: "Curso Técnico • Em andamento",
    description: "Estudo prático de monitoramento de redes e servidores via SNMP, acompanhamento de métricas e criação de dashboards no Grafana."
  },
  {
    id: "4",
    course: "Servidores Linux & Proxmox VE",
    school: "Virtualização & Infraestrutura",
    status: "Curso Técnico • Em andamento",
    description: "Fundamentos práticos em virtualização com Proxmox VE, administração de ambientes Ubuntu Server, containers Docker e firewall pfSense."
  }
];

export default function App() {
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const prefersReducedMotion = useReducedMotion();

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

  const hasCustomSubtitle = Boolean(
    content?.hero_subtitle &&
    content.hero_subtitle.trim() !== "" &&
    content.hero_subtitle.trim() !== "Transformando ideias em soluções reais."
  );

  const hasCustomAbout = Boolean(
    content?.about_text &&
    content.about_text.trim() !== "" &&
    content.about_text.trim() !== "Sou um desenvolvedor apaixonado por tecnologia..."
  );

  return (
    <div className="min-h-screen bg-[#0b0d0d] technical-grid text-zinc-100 selection:bg-[#2ca596]/30 selection:text-[#52c4b6] font-sans antialiased overflow-x-clip w-full">
      {showAdmin && (
        <Suspense fallback={null}>
          <AdminPanel onClose={() => setShowAdmin(false)} />
        </Suspense>
      )}
      <div className="w-full">
        {/* Subtle Ambient Background Lighting aligned with Logo Teal & Platinum Silver */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute top-[-10%] left-[-10%] w-[42%] h-[42%] bg-[#2ca596]/[0.07] blur-[130px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[42%] h-[42%] bg-[#156d62]/[0.08] blur-[130px] rounded-full"></div>
        </div>

        {/* Full Centered Navigation (Visible only when at the top of the page) */}
        <AnimatePresence initial={false}>
          {!scrolled && (
            <motion.div 
              key="main-centered-nav-wrapper"
              initial={typeof window !== "undefined" && window.innerWidth < 768 ? false : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ 
                opacity: 0, 
                y: -12,
                transition: { duration: 0.25, ease: "easeInOut" } 
              }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="fixed top-4 md:top-6 left-0 right-0 z-50 flex justify-center pointer-events-none px-3 sm:px-4"
            >
              <nav className="pointer-events-auto w-full max-w-5xl" aria-label="Navegação principal">
                <div className="rounded-2xl md:rounded-full px-3.5 sm:px-4 md:px-6 py-2 sm:py-3 flex items-center justify-between border bg-[#0e1111]/90 md:bg-[#0e1111]/75 backdrop-blur-xl border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)] md:shadow-none transition-colors duration-300">
                  <div className="flex items-center gap-2 shrink-0">
                    <motion.button 
                      type="button"
                      onClick={(e) => handleNavClick(e, "hero")}
                      whileHover={{ scale: 1.05 }}
                      aria-label="Ir para o início"
                      className="flex items-center gap-1.5 cursor-pointer py-0.5"
                    >
                      <BrandMonogram className="w-8 h-5 sm:w-9 sm:h-6" />
                    </motion.button>
                    <div className="hidden md:block">
                      <PixelDevTag />
                    </div>
                  </div>
                  <div className="flex flex-1 md:flex-none justify-end gap-1 sm:gap-2 md:gap-4 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {navItems.map((item) => (
                      <button 
                        type="button"
                        key={item.id}
                        onClick={(e) => handleNavClick(e, item.id)} 
                        className={`relative shrink-0 px-3 md:px-3 py-2 md:py-1 text-[11px] sm:text-[12px] md:text-sm font-medium transition-colors duration-300 rounded-xl md:rounded-full group cursor-pointer ${
                          activeSection === item.id 
                            ? "text-white" 
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        {item.label}
                        <div className={`absolute -bottom-1 left-1/2 w-4 h-0.5 bg-[#2ca596] rounded-full transition-transform duration-300 -translate-x-1/2 scale-x-0 ${activeSection !== item.id ? 'group-hover:scale-x-100' : ''} hidden md:block`} />
                        {activeSection === item.id && (
                          <motion.div 
                            layoutId="activeNav"
                            className="absolute inset-0 bg-[#2ca596]/20 border border-[#2ca596]/45 rounded-xl md:rounded-full -z-10 shadow-[0_0_15px_rgba(44,165,150,0.2)] md:shadow-none"
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                      </button>
                    ))}
                    
                    <motion.a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      aria-label="Agendar conversa no WhatsApp"
                      className="ml-2 hidden md:flex shrink-0 px-4 py-1.5 text-xs font-bold text-zinc-950 bg-gradient-to-r from-[#2ca596] to-[#52c4b6] rounded-full items-center gap-2 hover:shadow-[0_0_20px_rgba(44,165,150,0.45)] transition-shadow"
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
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={isMenuOpen}
                className={`group flex items-center gap-2 p-2 sm:p-2.5 rounded-2xl border transition-[background-color,border-color,color,box-shadow] duration-300 backdrop-blur-2xl select-none cursor-pointer ${
                  isMenuOpen
                    ? "bg-[#111918]/95 border-[#52c4b6] text-[#52c4b6] shadow-[0_0_25px_rgba(44,165,150,0.4)]"
                    : "bg-[#111515]/90 hover:bg-[#141a1a]/95 border-[#2ca596]/35 hover:border-[#52c4b6]/60 text-zinc-200 hover:text-white shadow-[0_8px_30px_rgba(0,0,0,0.75),0_0_20px_rgba(44,165,150,0.15)]"
                }`}
              >
                <div className="px-1.5 py-1 rounded-lg bg-[#2ca596]/10 border border-[#2ca596]/30 flex items-center justify-center group-hover:border-[#52c4b6] transition-colors">
                  <BrandMonogram className="w-6 h-4" />
                </div>
                <div className="flex items-center justify-center pr-1 text-[#52c4b6]">
                  <AnimatePresence mode="wait" initial={false}>
                    {isMenuOpen ? (
                      <motion.div
                        key="close-icon"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="text-[#52c4b6]"
                      >
                        <X size={18} aria-hidden="true" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="menu-icon"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Menu size={18} aria-hidden="true" className="text-[#52c4b6]" />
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
                className="fixed left-4 sm:left-6 top-16 md:top-20 z-50 w-[240px] sm:w-64 p-3 rounded-2xl sm:rounded-3xl bg-[#111515]/95 border border-[#2ca596]/35 backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(44,165,150,0.22)] flex flex-col gap-2"
              >
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={(e) => {
                        handleNavClick(e, item.id);
                        setIsMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-medium flex items-center justify-between transition-colors group cursor-pointer ${
                        activeSection === item.id
                          ? "bg-[#2ca596]/20 text-white border border-[#2ca596]/45 shadow-[0_0_15px_rgba(44,165,150,0.2)]"
                          : "text-zinc-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <ChevronRight size={14} aria-hidden="true" className={activeSection === item.id ? "text-[#52c4b6]" : "text-zinc-600 group-hover:text-zinc-400"} />
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-2 mt-1 border-t border-white/10 flex flex-col gap-2">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Agendar conversa no WhatsApp"
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#177a6e] via-[#2ca596] to-[#52c4b6] text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(44,165,150,0.3)] hover:brightness-110 transition-[filter,box-shadow] uppercase tracking-wider"
                  >
                    <span>Agendar Conversa</span>
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      {/* Hero Section */}
      <Section id="hero" className="pt-28 sm:pt-36 md:pt-44 pb-16 md:pb-32 flex flex-col items-center text-center relative min-h-[90vh] md:min-h-screen justify-center w-full px-4 sm:px-6 md:px-12" noAnimation>
        <NetworkBackground />
        
        <div className="relative z-10 w-full max-w-5xl mx-auto px-2 sm:px-4 flex flex-col items-center">
          {/* Status Pill in Matte Carbon + Teal */}
          <div className="mb-6 sm:mb-7 w-full text-center flex justify-center px-2">
            <span className="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#111515]/95 border border-[#2ca596]/35 text-zinc-200 font-mono text-[10px] sm:text-xs font-medium tracking-wide flex items-center justify-center gap-2 text-center shadow-[0_0_25px_rgba(44,165,150,0.14)] max-w-full">
              <span className="w-2 h-2 rounded-full bg-[#52c4b6] animate-pulse shrink-0" />
              <span className="sm:hidden">Disponível para projetos · Paraná, BR</span>
              <span className="hidden sm:inline">Disponível para projetos e atuação técnica · Paraná, BR</span>
            </span>
          </div>
          
          {/* Main Headline following the Bicolor Identity of public/Logo.png: MATEUS (Platinum Silver) + PROCÓPIO (Brand Teal) */}
          <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-wider mb-4 md:mb-5 leading-tight md:leading-[1.08] uppercase max-w-5xl mx-auto text-balance px-2 w-full">
            <span className="block">
              <span className="text-[#f4f7f6]">MATEUS </span>
              <span className="text-[#52c4b6] md:text-brand-teal">PROCÓPIO</span>
              <span className="block text-base sm:text-2xl md:text-3xl lg:text-4xl text-zinc-300 font-semibold tracking-[0.16em] mt-1">
                RODRIGUES DA SILVA
              </span>
            </span>
            <span className="block text-lg sm:text-2xl md:text-4xl lg:text-5xl mt-3 md:mt-5 text-[#52c4b6] tracking-normal font-bold">
              Desenvolvedor Full-Stack &amp; Sistemas Web
            </span>
          </h1>

          {/* Signature Divider from Logo.png: "— TECNOLOGIA QUE CONECTA —" */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 my-4 sm:my-5 w-full max-w-md mx-auto px-4" aria-hidden="true">
            <span className="h-[1.5px] flex-1 brand-hairline-left rounded-full" />
            <span className="font-sans text-[10px] sm:text-xs text-zinc-300 tracking-[0.28em] uppercase font-medium shrink-0">
              Tecnologia que Conecta
            </span>
            <span className="h-[1.5px] flex-1 brand-hairline-right rounded-full" />
          </div>
          
          <p className="text-sm sm:text-lg md:text-xl text-zinc-300 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed font-normal text-pretty px-3 sm:px-4 w-full">
            {hasCustomSubtitle
              ? content?.hero_subtitle
              : "Estudante de Análise e Desenvolvimento de Sistemas focado na criação de aplicações web modernas, com base sólida em infraestrutura de TI e redes."}
          </p>
          
          <div className="flex flex-row items-center justify-center gap-3 sm:gap-4 px-2 sm:px-0 w-full sm:w-auto">
            <motion.a 
              href={WHATSAPP_URL} 
              target="_blank" 
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Falar no WhatsApp com Mateus Procópio"
              className="group justify-center px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-[#156d62] via-[#2ca596] to-[#52c4b6] text-zinc-950 rounded-xl md:rounded-2xl font-bold flex items-center gap-2.5 transition-[box-shadow,transform] shadow-[0_0_30px_rgba(44,165,150,0.35)] hover:shadow-[0_0_50px_rgba(82,196,182,0.5)] text-xs sm:text-sm md:text-base uppercase tracking-wider whitespace-nowrap shrink-0"
            >
              <span>Falar no WhatsApp</span>
              <ArrowRight size={18} aria-hidden="true" className="group-hover:translate-x-1 transition-transform shrink-0" />
            </motion.a>
            <motion.a 
              whileHover={{ y: -2, scale: 1.05 }} 
              whileTap={{ scale: 0.95 }} 
              href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="shrink-0 flex justify-center items-center p-3.5 sm:p-4 bg-[#111515]/90 border border-white/10 rounded-xl md:rounded-2xl hover:border-[#2ca596]/60 hover:text-[#52c4b6] transition-colors backdrop-blur-md" 
              aria-label="Perfil do LinkedIn"
            >
              <Linkedin size={20} aria-hidden="true" />
            </motion.a>
          </div>
        </div>

        <div className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500" aria-hidden="true">
          <span className="text-[11px] uppercase tracking-widest font-mono">Scroll</span>
          <motion.div
            animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
            transition={prefersReducedMotion ? undefined : { repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <ArrowRight size={14} className="rotate-90 text-[#2ca596]" />
          </motion.div>
        </div>
      </Section>

      {/* About Section */}
      <Section id="sobre" className="relative">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-center w-full">
          <div className="lg:col-span-7 w-full min-w-0">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="h-px w-8 md:w-12 bg-[#2ca596]" aria-hidden="true"></div>
              <span className="text-[#52c4b6] font-mono text-xs sm:text-sm tracking-widest uppercase">
                Sobre Mim &amp; Atuação
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-5 md:mb-6 leading-tight text-white text-balance">
              Desenvolvimento de sistemas aliado a uma base sólida em infraestrutura.
            </h2>
            <div className="text-zinc-300 text-sm sm:text-base md:text-lg leading-relaxed mb-5 font-normal text-pretty max-w-[65ch]">
              {hasCustomAbout ? (
                <div className="prose prose-invert max-w-none prose-p:text-zinc-300 prose-p:font-normal w-full overflow-hidden">
                  <Markdown>{content?.about_text}</Markdown>
                </div>
              ) : (
                <p>
                  Sou <strong className="text-white font-semibold">Mateus Procópio Rodrigues da Silva</strong>, estudante de <strong className="text-[#52c4b6] font-medium">Análise e Desenvolvimento de Sistemas</strong> com foco em <strong className="text-[#52c4b6] font-medium">Desenvolvimento Full-Stack</strong> e conhecimentos fundamentais em <strong className="text-zinc-200 font-medium">Infraestrutura de TI &amp; Redes</strong>.
                </p>
              )}
            </div>
            {!hasCustomAbout && (
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-8 font-normal text-pretty max-w-[65ch]">
                No desenvolvimento, construo aplicações web modernas com React, TypeScript, Node.js e PostgreSQL. Na área de infraestrutura e redes (Linux, MikroTik, Proxmox e Zabbix), conto com uma base prática em constante aprimoramento — e total disposição para estudar demandas específicas e evoluir em conjunto em novas parcerias.
              </p>
            )}
            
            {/* Two Core Pillars: Teal-Emerald (ADS Primary) + Platinum Silver (Infra Secondary), mirroring Logo.png */}
            <div className="grid sm:grid-cols-2 gap-4 mt-6 w-full">
              <div className="p-5 rounded-2xl bg-[#111515]/90 border border-[#2ca596]/25 hover:border-[#52c4b6]/50 transition-colors min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#2ca596]/15 border border-[#2ca596]/30 flex items-center justify-center mb-3.5">
                  <Terminal className="text-[#52c4b6]" size={19} aria-hidden="true" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">
                  Análise &amp; Desenvolvimento de Sistemas
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty">
                  Desenvolvimento de sites institucionais de alta conversão, plataformas com área de membros e pagamentos, sistemas de gestão interna e automações integradas ao Telegram.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#111515]/90 border border-white/10 hover:border-zinc-300/35 transition-colors min-w-0">
                <div className="w-10 h-10 rounded-xl bg-zinc-200/10 border border-zinc-300/20 flex items-center justify-center mb-3.5">
                  <Server className="text-zinc-200" size={19} aria-hidden="true" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">
                  Base em Infraestrutura &amp; Redes
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty">
                  Conhecimento fundamental e prático em Linux, MikroTik, Proxmox e Zabbix. Se o projeto exigir, aprofundo os estudos necessários para construirmos uma parceria sólida.
                </p>
              </div>
            </div>

            {/* Structured Technical Stacks */}
            <div className="mt-4 space-y-3 w-full">
              {/* Domain 1: Análise e Desenvolvimento de Sistemas (Logo Teal-Emerald) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#111515]/60 border border-[#2ca596]/25 hover:border-[#2ca596]/45 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <Terminal size={15} aria-hidden="true" className="text-[#52c4b6]" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#52c4b6]">
                    Análise e Desenvolvimento de Sistemas (Full-Stack)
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
                    "Telegram Bot API",
                    "Git & GitHub"
                  ].map((tech) => (
                    <span 
                      key={tech} 
                      className="px-2.5 sm:px-3 py-1 rounded-lg bg-[#2ca596]/12 border border-[#2ca596]/30 text-[#a7ece3] text-[11px] sm:text-xs font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Domain 2: Base Técnica em Infra & Networks (Logo Platinum Silver) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#111515]/60 border border-white/10 hover:border-zinc-300/30 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <Network size={15} aria-hidden="true" className="text-zinc-300" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-zinc-300">
                    Base Técnica &amp; Estudos: Infraestrutura, Redes e Servidores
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
                      className="px-2.5 sm:px-3 py-1 rounded-lg bg-zinc-200/[0.07] border border-zinc-300/20 text-zinc-200 text-[11px] sm:text-xs font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Column: Clean Unobstructed Portrait Photo Card */}
          <div className="lg:col-span-5 relative w-full min-w-0 mt-8 lg:mt-0 px-2 sm:px-0">
            <div className="relative z-10 mx-auto max-w-sm lg:max-w-none">
              <div className="aspect-[4/5] rounded-3xl sm:rounded-[3rem] overflow-hidden border border-[#2ca596]/25 bg-[#111515] group relative flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
                {content?.profile_image ? (
                  <img 
                    src={content.profile_image} 
                    alt="Mateus Procópio" 
                    width={480}
                    height={600}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#141919] via-[#0e1111] to-[#0b0d0d] text-center select-none">
                    <div className="w-28 h-24 rounded-3xl bg-[#2ca596]/10 border border-[#2ca596]/30 flex items-center justify-center mb-6 shadow-[0_0_35px_rgba(44,165,150,0.2)]">
                      <BrandMonogram className="w-16 h-11" />
                    </div>
                    <div className="px-3 py-1 rounded-full bg-[#2ca596]/15 border border-[#2ca596]/30 text-[#52c4b6] font-mono text-[10px] tracking-widest uppercase mb-2">
                      .DEV &amp; ADS
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-white tracking-wide uppercase">
                      Mateus Procópio
                    </h3>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity pointer-events-none" aria-hidden="true"></div>
              </div>
            </div>
            
            {/* Decorative ambient glow behind portrait */}
            <div className="absolute -top-12 -right-12 w-48 sm:w-64 h-48 sm:h-64 bg-[#2ca596]/10 blur-[80px] rounded-full -z-10 pointer-events-none" aria-hidden="true"></div>
          </div>
        </div>
      </Section>

      {/* Education & Certifications Section (Technical Qualification Ledger) */}
      <Section id="formacao" className="relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14 px-2 sm:px-0">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-px bg-[#2ca596]" aria-hidden="true"></span>
              <span className="text-[#52c4b6] font-mono text-xs sm:text-sm tracking-widest uppercase">
                Qualificação &amp; Estudos
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white text-balance">
              Formação &amp; Capacitações
            </h2>
          </div>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-md font-normal leading-relaxed text-pretty">
            Graduação em Análise e Desenvolvimento de Sistemas aliada a estudos práticos contínuos em redes, virtualização e monitoramento.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6 w-full">
          {educationItems.map((item, index) => {
            const isPrimaryTeal = index % 2 === 0;
            const IconComponent = index % 4 === 0 
              ? GraduationCap 
              : index % 4 === 1 
                ? Cpu 
                : index % 4 === 2 
                  ? Activity 
                  : Layers;

            const parts = item.status ? item.status.split('•').map(s => s.trim()) : ['Formação', 'Em andamento'];
            const categoryLabel = parts[0] || 'Formação';
            const progressLabel = parts[1] || item.status || 'Em andamento';
            const formattedIdx = String(index + 1).padStart(2, '0');

            return (
              <div 
                key={item.id || index}
                className={`group p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-[#111515]/90 border border-white/10 ${
                  isPrimaryTeal ? 'hover:border-[#2ca596]/50' : 'hover:border-zinc-300/40'
                } transition-colors relative flex flex-col justify-between min-w-0`}
              >
                <div>
                  {/* Top Metadata Ledger Row */}
                  <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono tabular-nums text-xs font-bold text-zinc-500">
                        {formattedIdx}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-md font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider border ${
                        isPrimaryTeal
                          ? 'bg-[#2ca596]/15 border-[#2ca596]/30 text-[#52c4b6]'
                          : 'bg-zinc-200/10 border-zinc-300/25 text-zinc-200'
                      }`}>
                        {categoryLabel}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-300 bg-white/[0.04] border border-white/10 px-2.5 py-0.5 rounded-full shrink-0">
                      <span className={`w-1.5 h-1.5 rounded-full ${isPrimaryTeal ? 'bg-[#52c4b6]' : 'bg-zinc-300'}`} />
                      {progressLabel}
                    </span>
                  </div>

                  {/* Course & Institution */}
                  <div className="flex items-start gap-3.5 mb-3">
                    <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                      isPrimaryTeal
                        ? 'bg-[#2ca596]/15 border-[#2ca596]/25 text-[#52c4b6] group-hover:bg-[#2ca596] group-hover:text-zinc-950'
                        : 'bg-zinc-200/10 border-zinc-300/20 text-zinc-200 group-hover:bg-zinc-200 group-hover:text-zinc-950'
                    }`}>
                      <IconComponent size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-white leading-snug text-balance">
                        {item.course}
                      </h3>
                      <p className={`text-xs sm:text-sm font-medium mt-0.5 ${isPrimaryTeal ? 'text-[#52c4b6]' : 'text-zinc-300'}`}>
                        {item.school}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-zinc-400 leading-relaxed font-normal text-xs sm:text-sm text-pretty pt-2">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Projects Section */}
      <section id="projetos" className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-12 max-w-7xl mx-auto w-full box-border relative">
        <div className="flex flex-col mb-8 sm:mb-14 px-2 sm:px-0">
          <div className="flex items-center gap-3 mb-3 sm:mb-4">
            <span className="w-8 h-px bg-[#2ca596]" aria-hidden="true"></span>
            <span className="text-[#52c4b6] font-mono text-xs sm:text-sm tracking-widest uppercase block">
              Portfólio &amp; Cases Reais
            </span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white text-balance">
              Projetos em Destaque
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-md font-normal leading-relaxed text-pretty">
              Role para explorar cada sistema empilhado ou clique nas abas superiores para alternar entre os cases.
            </p>
          </div>
        </div>

        <ProjectCarousel />
      </section>

      {/* Contact Section */}
      <Section id="contato" className="relative overflow-hidden rounded-3xl md:rounded-[3.5rem] bg-[#111515]/95 border border-[#2ca596]/25 my-8 sm:my-12 md:my-20 px-4 sm:px-8 md:px-12">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-0 w-full h-full bg-[#2ca596]/[0.06] blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl mx-auto text-center py-8 sm:py-10 md:py-12 px-2 sm:px-4 w-full">
          <span className="inline-block font-mono text-xs text-[#52c4b6] uppercase tracking-widest mb-3">
            Contato Direto
          </span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 sm:mb-6 tracking-tight leading-tight text-white text-balance">
            Vamos conversar sobre o seu próximo projeto?
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mb-8 sm:mb-10 text-pretty">
            Disponível para desenvolvimento de sistemas web sob medida, aprendizado conjunto em demandas de infraestrutura e parcerias técnicas.
          </p>
          
          <div className="flex flex-col items-center gap-5 sm:gap-6 md:gap-8 w-full max-w-sm mx-auto md:max-w-none">
            <motion.a 
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Entrar em contato via WhatsApp com Mateus Procópio"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 bg-gradient-to-r from-[#156d62] via-[#2ca596] to-[#52c4b6] text-zinc-950 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm md:text-lg flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(44,165,150,0.35)] hover:shadow-[0_0_45px_rgba(82,196,182,0.5)] transition-shadow text-center uppercase tracking-wider"
            >
              <span>Chamar no WhatsApp</span>
              <ArrowRight size={18} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
            </motion.a>
            
            <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8 mt-2 w-full px-2">
              <button 
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(content?.contacts?.email || "mateus22rodrigues@gmail.com");
                  setCopiedEmail(true);
                  setTimeout(() => setCopiedEmail(false), 2500);
                }} 
                aria-live="polite"
                className="flex items-center gap-2 text-zinc-300 hover:text-white transition-colors font-mono text-[11px] sm:text-xs md:text-sm tracking-wider group cursor-pointer"
                title="Copiar e-mail"
                aria-label="Copiar endereço de e-mail de Mateus Procópio"
              >
                {copiedEmail ? (
                  <>
                    <Check size={16} aria-hidden="true" className="text-[#52c4b6] shrink-0" />
                    <span className="text-[#52c4b6] font-bold">E-mail copiado!</span>
                  </>
                ) : (
                  <>
                    <Mail size={16} aria-hidden="true" className="text-[#52c4b6] shrink-0" />
                    <span>{content?.contacts?.email || "mateus22rodrigues@gmail.com"}</span>
                    <Copy size={13} aria-hidden="true" className="text-zinc-500 group-hover:text-[#52c4b6] transition-colors ml-0.5" />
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
                className="flex items-center gap-2 text-zinc-300 hover:text-white transition-colors font-mono text-[11px] sm:text-xs md:text-sm tracking-wider uppercase"
              >
                <Linkedin size={16} aria-hidden="true" className="text-[#52c4b6] shrink-0" />
                <span>LinkedIn</span>
              </motion.a>
              <motion.a 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                href="/curriculo-mateus-procopio.pdf" 
                download="Curriculo-Mateus-Procopio.pdf" 
                aria-label="Baixar Currículo em formato PDF" 
                className="flex items-center gap-2 text-zinc-300 hover:text-[#52c4b6] transition-colors font-mono text-[11px] sm:text-xs md:text-sm tracking-wider uppercase"
              >
                <Download size={16} aria-hidden="true" className="text-[#52c4b6] shrink-0" /> 
                <span>Currículo (PDF)</span>
              </motion.a>
            </div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="py-12 sm:py-20 border-t border-white/5 text-center relative w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8 w-full">
          <motion.a 
            href="#hero"
            onClick={(e) => handleNavClick(e, "hero")}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center justify-center md:justify-start group cursor-pointer"
            aria-label="Mateus Procópio - Início"
          >
            <img 
              src="/Logo.png" 
              alt="Mateus Procópio - Tecnologia que Conecta" 
              width={240}
              height={96}
              loading="lazy"
              decoding="async"
              className="h-20 sm:h-24 md:h-28 w-auto object-contain rounded-2xl select-none drop-shadow-[0_0_25px_rgba(44,165,150,0.22)] group-hover:drop-shadow-[0_0_35px_rgba(82,196,182,0.45)] transition-[filter] duration-300" 
            />
          </motion.a>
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
              className="cursor-pointer opacity-10 hover:opacity-100 focus:opacity-100 transition-opacity text-[#2ca596]"
              title="Acesso Admin"
              aria-label="Acesso ao Painel Administrativo"
            >.</span>
          </p>
          <div className="flex gap-6">
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="text-zinc-500 hover:text-[#52c4b6] transition-colors" aria-label="Enviar e-mail"><Mail size={20} aria-hidden="true" /></motion.a>
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-[#52c4b6] transition-colors" aria-label="Perfil no LinkedIn"><Linkedin size={20} aria-hidden="true" /></motion.a>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button */}
      <AnimatePresence>
        {scrolled && (
          <motion.button
            type="button"
            key="back-to-top"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Voltar ao topo"
            className="fixed right-4 sm:right-6 bottom-5 sm:bottom-6 z-40 p-3 rounded-2xl bg-[#111515]/90 hover:bg-[#161c1c] border border-[#2ca596]/35 hover:border-[#52c4b6]/70 text-[#52c4b6] shadow-[0_8px_25px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-colors group cursor-pointer"
          >
            <ArrowRight size={18} aria-hidden="true" className="-rotate-90 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
