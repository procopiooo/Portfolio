import React, { ReactNode, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BootSequence } from "./components/BootSequence";
import { NetworkBackground } from "./components/NetworkBackground";
import { ProjectCarousel } from "./components/ProjectCarousel";
import { AdminPanel } from "./components/AdminPanel";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./lib/firebase";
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
  Instagram
} from "lucide-react";

const Section = ({ children, id, className = "", noAnimation = false }: { children: ReactNode, id?: string, className?: string, noAnimation?: boolean }) => {
  if (noAnimation) {
    return (
      <section id={id} className={`py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto ${className}`}>
        {children}
      </section>
    );
  }
  return (
    <motion.section 
      id={id} 
      className={`py-16 md:py-24 px-6 md:px-12 max-w-7xl mx-auto ${className}`}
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
    <div className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 flex items-center">
      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-tight">INFRA</span>
    </div>
    <div className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 flex items-center">
      <span className="text-[9px] font-bold text-emerald-400 tracking-widest uppercase">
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
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  profileImage?: string;
  education: EducationItem[];
  contacts: {
    email: string;
    linkedin: string;
  };
}

export default function App() {
  const name = "Mateus Procopio";
  const fullName = "Mateus Procopio Rodrigues da Silva";
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [content, setContent] = useState<PortfolioContent | null>(null);

  useEffect(() => {
    async function fetchContent() {
      try {
        const snap = await getDoc(doc(db, "portfolio_content", "main"));
        if (snap.exists()) {
          setContent(snap.data() as PortfolioContent);
        }
      } catch (err) {
        console.warn("Conteúdo customizado ainda não carregado ou sem permissão, usando o padrão.");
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
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-200 font-sans antialiased overflow-x-hidden">
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      >
        {/* Background Glows */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full"></div>
        </div>

        {/* Navigation */}
      <nav className="fixed bottom-6 md:bottom-auto md:top-6 left-1/2 -translate-x-1/2 z-50 w-[92%] sm:w-[90%] max-w-2xl">
        <div className={`rounded-2xl md:rounded-full px-4 md:px-6 py-3 flex items-center justify-between border transition-all duration-300 ${scrolled ? 'bg-[#050505]/90 backdrop-blur-xl border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)]' : 'bg-[#050505]/70 md:bg-black/40 backdrop-blur-xl border-white/10 md:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] md:shadow-none'}`}>
          <div className="flex items-center gap-2 mx-auto md:mx-0">
            <motion.button 
              onClick={(e) => handleNavClick(e as any, "hero")}
              whileHover={{ scale: 1.05 }}
              className="font-display font-bold text-2xl text-emerald-500 tracking-widest uppercase hidden md:block"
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
                onClick={(e) => handleNavClick(e as any, item.id)} 
                className={`relative shrink-0 px-3 md:px-3 py-2 md:py-1 text-[11px] sm:text-[12px] md:text-sm font-medium transition-all duration-300 rounded-xl md:rounded-full group ${
                  activeSection === item.id 
                    ? "text-white" 
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {item.label}
                <div className={`absolute -bottom-1 left-1/2 w-4 h-0.5 bg-emerald-500 rounded-full transition-all duration-300 -translate-x-1/2 scale-x-0 ${activeSection !== item.id ? 'group-hover:scale-x-100' : ''} hidden md:block`} />
                {activeSection === item.id && (
                  <motion.div 
                    layoutId="activeNav"
                    className="absolute inset-0 bg-emerald-500/20 md:bg-emerald-500/20 border border-emerald-500/40 md:border-emerald-500/30 rounded-xl md:rounded-full -z-10 shadow-[0_0_15px_rgba(16,185,129,0.15)] md:shadow-none"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <Section id="hero" className="pt-32 md:pt-48 pb-16 md:pb-32 flex flex-col items-center text-center relative min-h-[90vh] md:min-h-screen justify-center" noAnimation>
        <NetworkBackground />
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0 }}
          className="relative z-10"
        >
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="px-4 py-2 md:py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 md:border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.15)] md:shadow-none"
            >
              <Sparkles size={12} /> Disponível para Freelance
            </motion.span>
          </div>
          
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-display font-bold tracking-tight mb-6 md:mb-8 bg-gradient-to-b from-white to-zinc-400 md:to-zinc-500 bg-clip-text text-transparent leading-[0.9] uppercase">
            <motion.span 
              className="block"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
            >
              Mateus
            </motion.span>
            <motion.span 
              className="block"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4, ease: "easeOut" }}
            >
              Procopio
            </motion.span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
            className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-4 leading-relaxed font-medium"
          >
            {content?.heroSubtitle || "Transformando tecnologia em soluções digitais de alto impacto."}
          </motion.p>
          
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4, ease: "easeOut" }}
            className="text-base md:text-lg text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed font-light"
          >
            Estudante de <span className="text-purple-400 font-medium tracking-wider">ADS</span>, construindo conhecimento e experiência com foco em <span className="text-emerald-400 font-medium">Infraestrutura, Redes e Desenvolvimento</span>, áreas nas quais busco evoluir profissionalmente, enquanto acompanho e exploro novas tecnologias como <span className="text-blue-400 font-medium">Automação e Inteligência Artificial</span>.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="inline-flex items-center gap-2 md:gap-3 px-4 md:px-5 py-2 md:py-2.5 rounded-2xl md:rounded-full bg-zinc-900/80 border border-white/10 backdrop-blur-md mb-12 shadow-[0_0_25px_rgba(59,130,246,0.15)] md:shadow-[0_0_20px_rgba(59,130,246,0.1)] flex-wrap justify-center"
          >
            <span className="flex items-center gap-1.5 md:gap-2 text-[10px] md:text-[11px] font-bold text-blue-400 uppercase tracking-widest font-mono">
              <Sparkles size={14} className="text-blue-400" /> Powered by AI
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-700 hidden sm:block"></span>
            <span className="text-[10px] md:text-[11px] font-bold text-zinc-400 uppercase tracking-widest font-mono">Development</span>
            <span className="w-1 h-1 rounded-full bg-zinc-700 hidden sm:block"></span>
            <span className="text-[10px] md:text-[11px] font-bold text-zinc-400 uppercase tracking-widest font-mono">Networks</span>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6, ease: "easeOut" }}
            className="flex flex-col sm:flex-row w-full sm:w-auto items-center justify-center gap-4 md:gap-6"
          >
            <motion.a 
              href="https://wa.me/5544933001120" 
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="group w-full sm:w-auto justify-center px-10 py-4 md:py-5 bg-emerald-500 text-black rounded-xl md:rounded-2xl font-bold flex items-center gap-2 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] md:shadow-[0_0_40px_rgba(16,185,129,0.2)] hover:shadow-[0_0_60px_rgba(16,185,129,0.4)] text-sm md:text-base"
            >
              Vamos conversar <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
            </motion.a>
            <div className="flex w-full sm:w-auto">
              <motion.a whileHover={{ y: -2, scale: 1.05 }} whileTap={{ scale: 0.95 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none flex justify-center p-4 md:p-5 bg-zinc-900/80 md:bg-zinc-900/50 border border-white/10 md:border-white/5 rounded-xl md:rounded-2xl hover:border-emerald-500/50 hover:text-emerald-400 transition-all backdrop-blur-md md:backdrop-blur-sm hover:brightness-110">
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
            <ArrowRight size={14} className="rotate-90 text-emerald-500" />
          </motion.div>
        </motion.div>
      </Section>

      {/* About Section */}
      <Section id="sobre" className="relative">
        <div className="grid lg:grid-cols-12 gap-10 md:gap-16 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8">
              <div className="h-px w-8 md:w-12 bg-emerald-500/50"></div>
              <span className="text-emerald-500 font-mono text-xs md:text-sm tracking-widest uppercase">Sobre Mim</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 md:mb-8 leading-tight">
              Construindo o futuro da web com <span className="text-emerald-500">precisão</span> e criatividade.
            </h2>
            <div className="text-zinc-400 text-lg leading-relaxed mb-6 font-light">
              {content?.aboutText ? (
                <div className="prose prose-invert prose-emerald max-w-none prose-p:text-zinc-400 prose-p:font-light">
                  <Markdown>{content.aboutText}</Markdown>
                </div>
              ) : (
                <>Meu nome é <strong className="text-emerald-400 font-medium">Mateus Procopio Rodrigues da Silva</strong>. Atualmente, estou construindo minha trajetória na área de tecnologia, com maior interesse em <strong className="text-blue-400 font-medium">Infraestrutura, Redes e Desenvolvimento de Sistemas</strong>.</>
              )}
            </div>
            {!content?.aboutText && (<p className="text-zinc-400 text-lg leading-relaxed mb-10 font-light">
              Tenho experiência prática e conhecimentos em <strong className="text-emerald-400 font-medium">Servidores Linux, MikroTik e Virtualização com Proxmox</strong>, além de estar constantemente aprimorando minhas habilidades por meio de estudos e projetos. Busco unir desenvolvimento e infraestrutura para criar <strong className="text-blue-400 font-medium">soluções eficientes, funcionais e confiáveis</strong>, sempre evoluindo junto às novas tecnologias.
            </p>)}
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12">
              {[
                { name: "HTML/CSS/JS", color: "text-orange-500", bg: "bg-orange-500/10", border: "hover:border-orange-500/30" },
                { name: "Mikrotik", color: "text-blue-500", bg: "bg-blue-500/10", border: "hover:border-blue-500/30" },
                { name: "Linux", color: "text-yellow-500", bg: "bg-yellow-500/10", border: "hover:border-yellow-500/30" },
                { name: "Proxmox", color: "text-purple-500", bg: "bg-purple-500/10", border: "hover:border-purple-500/30" },
                { name: "Zabbix", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "hover:border-emerald-500/30" },
                { name: "Grafana", color: "text-orange-400", bg: "bg-orange-400/10", border: "hover:border-orange-400/30" },
                { name: "pfSense", color: "text-red-500", bg: "bg-red-500/10", border: "hover:border-red-500/30" },
                { name: "Ubuntu Server", color: "text-orange-600", bg: "bg-orange-600/10", border: "hover:border-orange-600/30" }
              ].map((skill, index) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  key={skill.name} 
                  className={`p-4 rounded-2xl ${skill.bg} border border-white/5 flex flex-col items-center justify-center gap-2 group ${skill.border} transition-all cursor-default hover:shadow-[0_4px_15px_rgba(0,0,0,0.2)]`}
                >
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${skill.color} text-center`}>{skill.name}</span>
                </motion.div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-6 mt-8">
              <motion.div whileHover={{ y: -6 }} className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 hover:border-emerald-500/20 transition-all group hover:shadow-[0_8px_30px_rgba(16,185,129,0.05)] cursor-default block">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Terminal className="text-emerald-500" size={24} />
                </div>
                <h3 className="text-lg font-bold mb-2">Desenvolvimento</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">Criação de interfaces modernas e funcionais utilizando as melhores práticas do mercado.</p>
              </motion.div>
              <motion.div whileHover={{ y: -6 }} className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 hover:border-blue-500/20 transition-all group hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="text-blue-500" size={24} />
                </div>
                <h3 className="text-lg font-bold mb-2">No-Code & IA</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">Uso de Inteligência Artificial para criar projetos e testar ideias de forma muito mais rápida.</p>
              </motion.div>
            </div>
          </div>
          
          <div className="lg:col-span-5 relative">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative z-10"
            >
              <div className="aspect-[4/5] rounded-[3rem] overflow-hidden border border-white/10 bg-zinc-900 group">
                <img 
                  src={content?.profileImage || "/profile.png"} 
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
                className="absolute -bottom-8 -left-8 p-8 glass rounded-3xl border border-white/10 shadow-2xl max-w-[220px] backdrop-blur-2xl bg-white/5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Status</span>
                </div>
                <p className="text-sm font-medium text-zinc-200 leading-snug italic">
                  "Transformando desafios em soluções escaláveis."
                </p>
              </motion.div>
            </motion.div>
            
            {/* Decorative circles */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500/5 blur-[80px] rounded-full -z-10"></div>
          </div>
        </div>
      </Section>

      {/* Education Section */}
      <Section id="formacao" className="relative">
        <div className="text-center mb-20">
          <span className="text-emerald-500 font-mono text-sm tracking-[0.3em] uppercase mb-4 block">Trajetória</span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight">Formação Acadêmica</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0 }}
            whileHover={{ y: -6 }}
            className="group p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-emerald-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(16,185,129,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 group-hover:bg-emerald-500 group-hover:text-black transition-all duration-500">
                <GraduationCap size={28} className="md:w-8 md:h-8" />
              </div>
              <span className="text-emerald-500 font-mono text-[10px] md:text-xs mb-2 block uppercase tracking-wider">Graduação</span>
              <h3 className="text-xl md:text-2xl font-bold mb-2">Análise e Desenvolvimento de Sistemas</h3>
              <p className="text-emerald-300 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-zinc-300 font-medium mb-4 md:mb-6 text-sm">Faculdade Descomplica</p>
              <p className="text-zinc-500 leading-relaxed font-light text-sm">
                Foco em arquitetura de sistemas, desenvolvimento ágil e tecnologias emergentes do ecossistema de software.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <GraduationCap size={100} className="md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -6 }}
            className="group p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500">
                <Cpu size={28} className="md:w-8 md:h-8" />
              </div>
              <span className="text-blue-500 font-mono text-[10px] md:text-xs mb-2 block uppercase tracking-wider">Especialização</span>
              <h3 className="text-xl md:text-2xl font-bold mb-2">Analista de Redes</h3>
              <p className="text-blue-400 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-blue-300 font-medium mb-4 md:mb-6 text-sm">Forum Telecom</p>
              <p className="text-zinc-500 leading-relaxed font-light text-sm">
                Especialista em Redes, Mikrotik e Linux, focado em infraestrutura crítica e conectividade.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Server size={100} className="md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -6 }}
            className="group p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-emerald-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(16,185,129,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 group-hover:bg-emerald-500 group-hover:text-black transition-all duration-500">
                <Activity size={28} className="md:w-8 md:h-8" />
              </div>
              <span className="text-emerald-500 font-mono text-[10px] md:text-xs mb-2 block uppercase tracking-wider">Monitoramento</span>
              <h3 className="text-xl md:text-2xl font-bold mb-2">Zabbix 7 + Grafana</h3>
              <p className="text-emerald-400 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-emerald-300 font-medium mb-4 md:mb-6 text-sm">Observabilidade</p>
              <p className="text-zinc-500 leading-relaxed font-light text-sm">
                Implementação de dashboards avançados e monitoramento de infraestrutura em tempo real para alta disponibilidade.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Activity size={100} className="md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ y: -6 }}
            className="group p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500">
                <Layers size={28} className="md:w-8 md:h-8" />
              </div>
              <span className="text-blue-500 font-mono text-[10px] md:text-xs mb-2 block uppercase tracking-wider">Infraestrutura</span>
              <h3 className="text-xl md:text-2xl font-bold mb-2">Servidores e Proxmox</h3>
              <p className="text-blue-400 font-medium mb-1 text-xs md:text-sm">Em andamento</p>
              <p className="text-blue-300 font-medium mb-4 md:mb-6 text-sm">Virtualização</p>
              <p className="text-zinc-500 leading-relaxed font-light text-sm">
                Gestão de ambientes virtualizados com Proxmox, incluindo ownCloud, Speedtest, pfSense e instalação de Ubuntu Server.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-8 md:p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Layers size={100} className="md:w-[120px] md:h-[120px]" />
            </div>
          </motion.div>
        </div>
      </Section>

      {/* Projects Section */}
      <Section id="projetos" className="relative w-full max-w-[100vw] overflow-hidden">
        <div className="flex flex-col mb-12">
          <span className="text-emerald-500 font-mono text-sm tracking-[0.3em] uppercase mb-4 block">Portfolio</span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight">Projetos Recentes</h2>
        </div>

        <ProjectCarousel />
      </Section>

      {/* Contact Section */}
      <Section id="contato" className="relative overflow-hidden rounded-[2.5rem] md:rounded-[4rem] bg-zinc-900/50 border border-white/5 my-12 md:my-20">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-full h-full bg-emerald-500/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl mx-auto text-center py-10 md:py-12">
          <span className="text-emerald-500 font-mono text-[10px] md:text-sm tracking-[0.3em] uppercase mb-4 md:mb-8 block">Contato</span>
          <h2 className="text-4xl md:text-7xl font-black mb-8 md:mb-10 tracking-tighter leading-tight">
            Vamos criar algo <span className="italic font-serif text-emerald-500">extraordinário</span>?
          </h2>
          
          <div className="flex flex-col items-center gap-6 md:gap-8 w-full max-w-sm mx-auto md:max-w-none">
            <motion.a 
              href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="group relative w-full md:w-auto px-6 md:px-12 py-5 md:py-6 bg-white text-black rounded-2xl md:rounded-[2rem] font-black text-sm md:text-xl flex items-center justify-center gap-3 md:gap-4 overflow-hidden shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(16,185,129,0.3)] transition-shadow"
            >
              <div className="absolute inset-0 bg-emerald-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative z-10 flex items-center gap-3 md:gap-4 group-hover:text-white transition-colors">
                <Mail size={20} className="md:w-6 md:h-6" /> Me envie um e-mail
              </span>
            </motion.a>
            
            <div className="flex flex-wrap justify-center gap-8 mt-2 md:mt-4">
              <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-all font-mono text-[10px] md:text-sm tracking-widest uppercase hover:brightness-125">
                <Linkedin size={16} className="text-emerald-500 md:w-[18px] md:h-[18px]" /> LinkedIn
              </motion.a>
            </div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 text-center relative">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <button 
            onClick={handleAdminTriggerClick}
            className="font-display font-bold text-3xl text-emerald-500 uppercase tracking-widest hover:text-emerald-400 transition-colors cursor-default md:cursor-pointer"
            title="Acesso Admin"
          >
            MP
          </button>
          <p className="text-zinc-500 text-sm font-light">
            © {new Date().getFullYear()} <span className="font-display font-medium uppercase tracking-wider">Mateus Procopio</span>. Todos os direitos reservados.
          </p>
          <div className="flex gap-6">
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="text-zinc-500 hover:text-white transition-colors"><Mail size={20} /></motion.a>
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href="https://www.linkedin.com/in/mateus-procopio-2562a82b3/" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors"><Linkedin size={20} /></motion.a>
          </div>
        </div>
      </footer>
      </motion.div>
    </div>
  );
}
