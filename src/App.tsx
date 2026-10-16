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
  FileText,
  Download,
  Network,
  ShieldCheck
} from "lucide-react";

const Section = ({ children, id, className = "", noAnimation = false }: { children: ReactNode, id?: string, className?: string, noAnimation?: boolean }) => {
  const prefersReducedMotion = useReducedMotion();
  if (noAnimation || prefersReducedMotion) {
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

const PixelDevTag = () => (
  <div className="flex items-center ml-1 gap-1.5">
    <div className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 flex items-center">
      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-tight">INFRA</span>
    </div>
    <div className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 flex items-center">
      <span className="text-[9px] font-bold text-cyan-400 tracking-widest uppercase">
        .DEV
      </span>
    </div>
  </div>
);

interface ArchitectureLayer {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  summary: string;
  specs: string[];
  telemetryLabel: string;
  telemetryValue: string;
  accent: "cyan" | "blue" | "emerald";
  icon: typeof Network;
}

const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: "edge",
    code: "L1 · EDGE",
    title: "Borda, Roteamento & Segurança",
    subtitle: "MikroTik RouterOS · pfSense · VLANs",
    summary: "Engenharia de conectividade física e lógica, segmentação de tráfego corporativo por VLANs, túneis VPN seguros e failover automático de links.",
    specs: ["MikroTik RouterOS", "pfSense Firewall", "VLANs & Roteamento", "VPN WireGuard/IPsec", "QoS & Contingência"],
    telemetryLabel: "TOPOLOGIA",
    telemetryValue: "Borda Redundante · Baixa Latência",
    accent: "cyan",
    icon: Network
  },
  {
    id: "infra",
    code: "L2 · INFRA",
    title: "Virtualização & Servidores Linux",
    subtitle: "Proxmox VE · Ubuntu/Debian · Docker",
    summary: "Consolidação de infraestrutura em clusters Proxmox VE (KVM/LXC), isolamento de serviços em containers Docker, hardening de acesso e rotinas de snapshot.",
    specs: ["Proxmox VE", "Linux (Ubuntu/Debian)", "Docker Containers", "KVM & LXC", "Backups & Storage"],
    telemetryLabel: "RUNTIME",
    telemetryValue: "Isolamento KVM/LXC · Alta Disponibilidade",
    accent: "blue",
    icon: Server
  },
  {
    id: "app",
    code: "L3 · APP",
    title: "Engenharia de Software Full-Stack",
    subtitle: "React · TypeScript · Node.js · PostgreSQL",
    summary: "Desenvolvimento de sistemas web de gestão, emissão local-first de orçamentos em PDF, modelagem relacional no Supabase e integrações via REST e Telegram API.",
    specs: ["React 19", "TypeScript", "Node.js", "Supabase & PostgreSQL", "Tailwind CSS", "Telegram Bot API"],
    telemetryLabel: "APLICAÇÃO",
    telemetryValue: "Tipagem Estrita · Sincronização Realtime",
    accent: "cyan",
    icon: Terminal
  },
  {
    id: "obs",
    code: "L4 · OBS",
    title: "Observabilidade & Telemetria",
    subtitle: "Zabbix 7 · Grafana · Monitoramento Ativo",
    summary: "Monitoramento proativo 24/7 de ativos de rede, servidores e enlaces rurais via SNMP e agentes, com dashboards de operação e alertas imediatos.",
    specs: ["Zabbix 7", "Grafana Dashboards", "SNMP v2/v3", "Alertas Automatizados", "Métricas de Uptime"],
    telemetryLabel: "MONITORAMENTO",
    telemetryValue: "Telemetria Ativa · Visibilidade Total",
    accent: "emerald",
    icon: Activity
  }
];

function ArchitectureConsole({ profileImage }: { profileImage?: string }) {
  const [activeLayerId, setActiveLayerId] = useState<string>("edge");
  const activeLayer = ARCHITECTURE_LAYERS.find((l) => l.id === activeLayerId) || ARCHITECTURE_LAYERS[0];

  return (
    <div className="w-full rounded-2xl sm:rounded-3xl bg-[#080d16]/90 border border-white/10 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
      {/* Console Top Header Bar */}
      <div className="px-4 sm:px-5 py-3 bg-[#05080f] border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="font-mono text-[10px] sm:text-[11px] font-semibold text-zinc-300 tracking-wider uppercase truncate">
            ARQUITETURA PONTA A PONTA // INFRA ↔ DEV
          </span>
        </div>
        <span className="font-mono tabular-nums text-[10px] text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded shrink-0">
          4 CAMADAS
        </span>
      </div>

      {/* Profile Portrait Header when photo is configured in Supabase */}
      {profileImage ? (
        <div className="relative h-64 sm:h-72 w-full border-b border-white/10 bg-zinc-950 overflow-hidden group">
          <img
            src={profileImage}
            alt="Mateus Procópio"
            width={480}
            height={360}
            className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060a11] via-[#060a11]/30 to-transparent pointer-events-none" />
          <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-cyan-500/30 text-cyan-400 font-mono text-[10px] uppercase tracking-wider mb-1">
                Full-Stack &amp; Infra TI
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white truncate drop-shadow">
                Mateus Procópio
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-white/10 font-mono text-[10px] text-emerald-400 flex items-center gap-1.5 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online
            </span>
          </div>
        </div>
      ) : null}

      {/* Interactive Layer Selector Stack */}
      <div className="p-3 sm:p-4 bg-[#060a11] border-b border-white/10">
        <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider mb-2.5 px-1 flex items-center justify-between">
          <span>Selecione uma camada para inspecionar:</span>
          <span className="text-cyan-400 font-semibold">Interativo</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5" role="tablist" aria-label="Camadas de Arquitetura">
          {ARCHITECTURE_LAYERS.map((layer) => {
            const Icon = layer.icon;
            const isSelected = layer.id === activeLayer.id;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveLayerId(layer.id)}
                className={`w-full text-left px-3 sm:px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? "bg-cyan-500/15 border-cyan-400/50 text-white"
                    : "bg-zinc-900/40 border-white/5 hover:border-white/15 hover:bg-zinc-900/80 text-zinc-400"
                }`}
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "bg-cyan-400 text-zinc-950"
                        : "bg-white/5 text-zinc-400"
                    }`}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono tabular-nums text-[10px] font-bold text-cyan-400">
                        {layer.code}
                      </span>
                      <span className="font-semibold text-xs sm:text-sm text-zinc-100 truncate">
                        {layer.title}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-zinc-400 truncate">
                      {layer.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform ${
                    isSelected ? "text-cyan-400 rotate-90" : "text-zinc-600"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Layer Detail Inspection Panel */}
      <div className="p-4 sm:p-5 bg-[#080d16]" role="tabpanel">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-semibold">
            ESPECIFICAÇÃO DA CAMADA // {activeLayer.code}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-400">
            <ShieldCheck size={12} aria-hidden="true" />
            Operacional
          </span>
        </div>

        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-4 text-pretty">
          {activeLayer.summary}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {activeLayer.specs.map((spec) => (
            <span
              key={spec}
              className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-zinc-200 font-mono text-[10px] sm:text-[11px]"
            >
              {spec}
            </span>
          ))}
        </div>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-zinc-500">{activeLayer.telemetryLabel}:</span>
          <span className="text-cyan-300 font-medium text-right">{activeLayer.telemetryValue}</span>
        </div>
      </div>
    </div>
  );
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

const WHATSAPP_URL = "https://wa.me/5544933001120?text=Ol%C3%A1%20Mateus!%20Vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto.";

const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: "1",
    course: "Análise e Desenvolvimento de Sistemas",
    school: "Faculdade Descomplica",
    status: "Graduação • Em andamento",
    description: "Foco em arquitetura de software, desenvolvimento full-stack ágil, bancos de dados relacionais e computação em nuvem."
  },
  {
    id: "2",
    course: "Analista de Redes & Telecom",
    school: "Forum Telecom",
    status: "Especialização • Em andamento",
    description: "Roteamento avançado com MikroTik RouterOS e Linux, voltado a infraestrutura crítica, segurança de borda e conectividade de alta escala."
  },
  {
    id: "3",
    course: "Zabbix 7 + Grafana",
    school: "Observabilidade & Monitoramento",
    status: "Certificação • Em andamento",
    description: "Implementação de monitoramento em tempo real via SNMP e agentes, dashboards operacionais proativos e alertas de incidentes."
  },
  {
    id: "4",
    course: "Servidores & Virtualização Proxmox",
    school: "Virtualização & Alta Disponibilidade",
    status: "Infraestrutura • Em andamento",
    description: "Gestão de clusters e ambientes virtualizados com Proxmox VE, pfSense Firewall, Ubuntu Server, containers Docker/LXC e storage."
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

  return (
    <div className="min-h-screen bg-[#050505] technical-grid text-zinc-100 selection:bg-cyan-500/30 selection:text-cyan-200 font-sans antialiased overflow-x-clip w-full">
      {showAdmin && (
        <Suspense fallback={null}>
          <AdminPanel onClose={() => setShowAdmin(false)} />
        </Suspense>
      )}
      <div className="w-full">
        {/* Subtle Ambient Background Lighting */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/[0.07] blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/[0.07] blur-[120px] rounded-full"></div>
        </div>

        {/* Full Centered Navigation (Visible only when at the top of the page) */}
        <AnimatePresence>
          {!scrolled && (
            <motion.div 
              key="main-centered-nav-wrapper"
              initial={{ opacity: 0, y: -12 }}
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
                <div className="rounded-2xl md:rounded-full px-3.5 sm:px-4 md:px-6 py-2 sm:py-3 flex items-center justify-between border bg-[#050505]/85 md:bg-black/55 backdrop-blur-xl border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] md:shadow-none transition-colors duration-300">
                  <div className="flex items-center gap-2 shrink-0">
                    <motion.button 
                      type="button"
                      onClick={(e) => handleNavClick(e, "hero")}
                      whileHover={{ scale: 1.05 }}
                      aria-label="Ir para o início"
                      className="font-display font-bold text-lg sm:text-xl md:text-2xl text-cyan-500 tracking-widest uppercase flex items-center gap-1 cursor-pointer"
                    >
                      MP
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
                        <div className={`absolute -bottom-1 left-1/2 w-4 h-0.5 bg-cyan-500 rounded-full transition-transform duration-300 -translate-x-1/2 scale-x-0 ${activeSection !== item.id ? 'group-hover:scale-x-100' : ''} hidden md:block`} />
                        {activeSection === item.id && (
                          <motion.div 
                            layoutId="activeNav"
                            className="absolute inset-0 bg-cyan-500/20 border border-cyan-500/40 md:border-cyan-500/30 rounded-xl md:rounded-full -z-10 shadow-[0_0_15px_rgba(6,182,212,0.15)] md:shadow-none"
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
                      className="hidden lg:flex shrink-0 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full items-center gap-1.5 transition-colors"
                    >
                      <Download size={13} aria-hidden="true" className="text-cyan-400" />
                      <span>CV</span>
                    </motion.a>

                    <motion.a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      aria-label="Agendar conversa no WhatsApp"
                      className="ml-2 hidden md:flex shrink-0 px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full items-center gap-2 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-shadow"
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
                    ? "bg-cyan-950/90 border-cyan-400 text-cyan-300 shadow-[0_0_25px_rgba(6,182,212,0.4)]"
                    : "bg-[#080d16]/85 hover:bg-[#080d16]/95 border-cyan-500/30 hover:border-cyan-400/60 text-zinc-200 hover:text-white shadow-[0_8px_30px_rgba(0,0,0,0.7),0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.8),0_0_25px_rgba(6,182,212,0.3)]"
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center font-display font-black text-cyan-400 text-xs tracking-wider group-hover:border-cyan-400 transition-colors">
                  MP
                </div>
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
                        <Menu size={18} aria-hidden="true" className="text-cyan-400" />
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
                className="fixed left-4 sm:left-6 top-16 md:top-20 z-50 w-[240px] sm:w-64 p-3 rounded-2xl sm:rounded-3xl bg-[#080d16]/95 border border-cyan-500/30 backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(6,182,212,0.25)] flex flex-col gap-2"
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
                          ? "bg-cyan-500/20 text-white border border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                          : "text-zinc-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <ChevronRight size={14} aria-hidden="true" className={activeSection === item.id ? "text-cyan-400" : "text-zinc-600 group-hover:text-zinc-400"} />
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
                    className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 hover:text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Download size={14} aria-hidden="true" className="text-cyan-400" />
                    <span>Baixar Currículo (PDF)</span>
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Agendar conversa no WhatsApp"
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:brightness-110 transition-[filter,box-shadow] uppercase tracking-wider"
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
        
        <div className="relative z-10 w-full max-w-5xl mx-auto px-2 sm:px-4 flex flex-col items-center">
          <div className="mb-6 sm:mb-8 w-full text-center flex justify-center px-2">
            <span className="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#080d16]/90 border border-cyan-500/30 text-zinc-200 font-mono text-[10px] sm:text-xs font-medium tracking-wide flex items-center justify-center gap-2 text-center shadow-[0_0_20px_rgba(6,182,212,0.12)] max-w-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="sm:hidden">Disponível para projetos · Paraná, BR</span>
              <span className="hidden sm:inline">Disponível para projetos e atuação técnica · Paraná, BR</span>
            </span>
          </div>
          
          <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight mb-6 md:mb-8 bg-gradient-to-b from-white to-zinc-300 bg-clip-text text-transparent leading-tight md:leading-[1.08] uppercase max-w-5xl mx-auto text-balance px-2 w-full">
            <span className="block">
              Mateus Procopio Rodrigues da Silva
            </span>
            <span className="block text-lg sm:text-3xl md:text-5xl mt-2.5 md:mt-4 text-cyan-400">
              Full-Stack &amp; Infraestrutura de TI
            </span>
          </h1>
          
          <p className="text-sm sm:text-lg md:text-xl text-zinc-300 max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed font-normal text-pretty px-3 sm:px-4 w-full">
            {content?.hero_subtitle || "Do roteamento de borda e virtualização Linux ao desenvolvimento de aplicações web em React, TypeScript e Node.js."}
          </p>
          
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5 sm:gap-4 px-2 sm:px-0 w-full sm:w-auto">
            <motion.a 
              href={WHATSAPP_URL} 
              target="_blank" 
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Falar no WhatsApp com Mateus Procópio"
              className="group w-full sm:w-auto justify-center px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl md:rounded-2xl font-bold flex items-center gap-2.5 transition-[box-shadow,transform] shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_50px_rgba(6,182,212,0.45)] text-xs sm:text-sm md:text-base uppercase tracking-wider whitespace-nowrap shrink-0"
            >
              <span>Falar no WhatsApp</span>
              <ArrowRight size={18} aria-hidden="true" className="group-hover:translate-x-1 transition-transform shrink-0" />
            </motion.a>
            <div className="flex items-center justify-center gap-2.5 sm:gap-4 w-full sm:w-auto">
              <motion.a 
                href="/curriculo-mateus-procopio.pdf" 
                download="Curriculo-Mateus-Procopio.pdf"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                aria-label="Baixar Currículo de Mateus Procópio em PDF"
                className="group flex-1 sm:flex-none justify-center px-5 sm:px-6 py-3.5 sm:py-4 bg-zinc-900/90 hover:bg-zinc-800/90 border border-cyan-500/30 hover:border-cyan-400 text-zinc-100 rounded-xl md:rounded-2xl font-bold flex items-center gap-2 transition-colors shadow-[0_0_20px_rgba(0,0,0,0.4)] text-xs sm:text-sm md:text-base uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText size={18} aria-hidden="true" className="text-cyan-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span>Baixar CV</span>
              </motion.a>
              <motion.a 
                whileHover={{ y: -2, scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="shrink-0 flex justify-center items-center p-3.5 sm:p-4 bg-zinc-900/80 border border-white/10 rounded-xl md:rounded-2xl hover:border-cyan-500/50 hover:text-cyan-400 transition-colors backdrop-blur-md" 
                aria-label="Perfil do LinkedIn"
              >
                <Linkedin size={20} aria-hidden="true" />
              </motion.a>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500" aria-hidden="true">
          <span className="text-[11px] uppercase tracking-widest font-mono">Scroll</span>
          <motion.div
            animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
            transition={prefersReducedMotion ? undefined : { repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <ArrowRight size={14} className="rotate-90 text-cyan-500" />
          </motion.div>
        </div>
      </Section>

      {/* About Section */}
      <Section id="sobre" className="relative">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start w-full">
          <div className="lg:col-span-7 w-full min-w-0">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="h-px w-8 md:w-12 bg-cyan-500/60" aria-hidden="true"></div>
              <span className="text-cyan-400 font-mono text-xs sm:text-sm tracking-widest uppercase">
                Sobre Mim &amp; Atuação
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold mb-5 md:mb-6 leading-tight text-white text-balance">
              Software bem arquitetado sobre infraestrutura que não para.
            </h2>
            <div className="text-zinc-300 text-sm sm:text-base md:text-lg leading-relaxed mb-5 font-normal text-pretty max-w-[65ch]">
              {content?.about_text ? (
                <div className="prose prose-invert prose-cyan max-w-none prose-p:text-zinc-300 prose-p:font-normal w-full overflow-hidden">
                  <Markdown>{content.about_text}</Markdown>
                </div>
              ) : (
                <p>
                  Sou <strong className="text-white font-semibold">Mateus Procópio Rodrigues da Silva</strong>, profissional com atuação híbrida em <strong className="text-cyan-300 font-medium">Engenharia de Software Full-Stack</strong> e <strong className="text-cyan-300 font-medium">Infraestrutura de Redes &amp; Servidores</strong>.
                </p>
              )}
            </div>
            {!content?.about_text && (
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-8 font-normal text-pretty max-w-[65ch]">
                Trabalho na interseção entre o código e a operação física: desde a configuração de roteadores MikroTik, firewalls pfSense, clusters Proxmox VE e monitoramento com Zabbix e Grafana, até o desenvolvimento de sistemas web modernos em React, TypeScript, Node.js e PostgreSQL.
              </p>
            )}
            
            {/* Two Core Engineering Pillars (Replaces the generic No-Code card) */}
            <div className="grid sm:grid-cols-2 gap-4 mt-6 w-full">
              <div className="p-5 rounded-2xl bg-[#080d16]/80 border border-white/10 hover:border-cyan-500/30 transition-colors min-w-0">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-3.5">
                  <Terminal className="text-cyan-400" size={19} aria-hidden="true" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">
                  Engenharia Full-Stack
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty">
                  Aplicações web em React, TypeScript e Node.js com PostgreSQL/Supabase, geração local-first de PDFs e bots integrados ao Telegram.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#080d16]/80 border border-white/10 hover:border-blue-500/30 transition-colors min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-3.5">
                  <Server className="text-blue-400" size={19} aria-hidden="true" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1.5">
                  Infraestrutura &amp; Redes
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty">
                  Administração de redes MikroTik RouterOS, servidores Linux, virtualização em Proxmox VE e observabilidade ativa 24/7 com Zabbix 7 e Grafana.
                </p>
              </div>
            </div>

            {/* Structured Technical Stacks */}
            <div className="mt-4 space-y-3 w-full">
              {/* Domain 1: Infra & Networks */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/40 border border-cyan-500/20 hover:border-cyan-500/40 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <Network size={15} aria-hidden="true" className="text-cyan-400" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                    Infraestrutura, Redes &amp; Observabilidade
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
                      className="px-2.5 sm:px-3 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-200 text-[11px] sm:text-xs font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Domain 2: Full-Stack Engineering */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/40 border border-blue-500/20 hover:border-blue-500/40 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <Terminal size={15} aria-hidden="true" className="text-blue-400" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-blue-300">
                    Desenvolvimento Full-Stack &amp; Dados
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
                      className="px-2.5 sm:px-3 py-1 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-200 text-[11px] sm:text-xs font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Column: Interactive End-to-End Architecture Console */}
          <div className="lg:col-span-5 relative w-full min-w-0 mt-4 lg:mt-0">
            <ArchitectureConsole profileImage={content?.profile_image} />
          </div>
        </div>
      </Section>

      {/* Education & Certifications Section (Technical Qualification Ledger) */}
      <Section id="formacao" className="relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14 px-2 sm:px-0">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-px bg-cyan-500" aria-hidden="true"></span>
              <span className="text-cyan-400 font-mono text-xs sm:text-sm tracking-widest uppercase">
                Qualificação Técnica
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white text-balance">
              Formação &amp; Especializações
            </h2>
          </div>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-md font-normal leading-relaxed text-pretty">
            Base acadêmica em engenharia de software combinada a certificações práticas em redes, virtualização e monitoramento.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6 w-full">
          {educationItems.map((item, index) => {
            const isCyan = index % 2 === 0;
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
                className={`group p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-[#080d16]/85 border border-white/10 ${
                  isCyan ? 'hover:border-cyan-500/40' : 'hover:border-blue-500/40'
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
                        isCyan
                          ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-300'
                          : 'bg-blue-500/10 border-blue-500/25 text-blue-300'
                      }`}>
                        {categoryLabel}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-300 bg-white/[0.04] border border-white/10 px-2.5 py-0.5 rounded-full shrink-0">
                      <span className={`w-1.5 h-1.5 rounded-full ${isCyan ? 'bg-cyan-400' : 'bg-blue-400'}`} />
                      {progressLabel}
                    </span>
                  </div>

                  {/* Course & Institution */}
                  <div className="flex items-start gap-3.5 mb-3">
                    <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                      isCyan
                        ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-zinc-950'
                        : 'bg-blue-500/10 border-blue-500/20 text-blue-400 group-hover:bg-blue-500 group-hover:text-zinc-950'
                    }`}>
                      <IconComponent size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-white leading-snug text-balance">
                        {item.course}
                      </h3>
                      <p className={`text-xs sm:text-sm font-medium mt-0.5 ${isCyan ? 'text-cyan-400' : 'text-blue-400'}`}>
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
            <span className="w-8 h-px bg-cyan-500" aria-hidden="true"></span>
            <span className="text-cyan-400 font-mono text-xs sm:text-sm tracking-widest uppercase block">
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
      <Section id="contato" className="relative overflow-hidden rounded-3xl md:rounded-[3.5rem] bg-[#080d16]/90 border border-white/10 my-8 sm:my-12 md:my-20 px-4 sm:px-8 md:px-12">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-0 w-full h-full bg-cyan-500/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl mx-auto text-center py-8 sm:py-10 md:py-12 px-2 sm:px-4 w-full">
          <span className="inline-block font-mono text-xs text-cyan-400 uppercase tracking-widest mb-3">
            Contato Direto
          </span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 sm:mb-6 tracking-tight leading-tight text-white text-balance">
            Vamos conversar sobre o seu próximo projeto?
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mb-8 sm:mb-10 text-pretty">
            Disponível para desenvolvimento de sistemas web sob medida, consultoria em infraestrutura de redes e oportunidades técnicas.
          </p>
          
          <div className="flex flex-col items-center gap-5 sm:gap-6 md:gap-8 w-full max-w-sm mx-auto md:max-w-none">
            <motion.a 
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Entrar em contato via WhatsApp com Mateus Procópio"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm md:text-lg flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_45px_rgba(6,182,212,0.45)] transition-shadow text-center uppercase tracking-wider"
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
                    <Check size={16} aria-hidden="true" className="text-emerald-400 shrink-0" />
                    <span className="text-emerald-400 font-bold">E-mail copiado!</span>
                  </>
                ) : (
                  <>
                    <Mail size={16} aria-hidden="true" className="text-cyan-400 shrink-0" />
                    <span>{content?.contacts?.email || "mateus22rodrigues@gmail.com"}</span>
                    <Copy size={13} aria-hidden="true" className="text-zinc-500 group-hover:text-cyan-400 transition-colors ml-0.5" />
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
                <Linkedin size={16} aria-hidden="true" className="text-cyan-400 shrink-0" />
                <span>LinkedIn</span>
              </motion.a>
              <motion.a 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                href="/curriculo-mateus-procopio.pdf" 
                download="Curriculo-Mateus-Procopio.pdf" 
                aria-label="Baixar Currículo em formato PDF" 
                className="flex items-center gap-2 text-zinc-300 hover:text-cyan-400 transition-colors font-mono text-[11px] sm:text-xs md:text-sm tracking-wider uppercase"
              >
                <Download size={16} aria-hidden="true" className="text-cyan-400 shrink-0" /> 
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
              src="/Logo-sem-fundo.png" 
              alt="Mateus Procópio - Tecnologia que Conecta" 
              width={240}
              height={96}
              loading="lazy"
              decoding="async"
              className="h-16 sm:h-20 md:h-24 w-auto object-contain select-none drop-shadow-[0_0_20px_rgba(6,182,212,0.25)] group-hover:drop-shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-[filter] duration-300" 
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
              className="cursor-pointer opacity-10 hover:opacity-100 focus:opacity-100 transition-opacity text-cyan-500"
              title="Acesso Admin"
              aria-label="Acesso ao Painel Administrativo"
            >.</span>
          </p>
          <div className="flex gap-6">
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="text-zinc-500 hover:text-white transition-colors" aria-label="Enviar e-mail"><Mail size={20} aria-hidden="true" /></motion.a>
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors" aria-label="Perfil no LinkedIn"><Linkedin size={20} aria-hidden="true" /></motion.a>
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
            className="fixed right-4 sm:right-6 bottom-5 sm:bottom-6 z-40 p-3 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800/90 border border-cyan-500/30 hover:border-cyan-400/70 text-cyan-400 shadow-[0_8px_25px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-colors group cursor-pointer"
          >
            <ArrowRight size={18} aria-hidden="true" className="-rotate-90 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
