import React, { ReactNode, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BootSequence } from "./components/BootSequence";
import { NetworkBackground } from "./components/NetworkBackground";
import { CustomCursor } from "./components/CustomCursor";
import { 
  Github, 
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
      <section id={id} className={`py-24 px-6 md:px-12 max-w-7xl mx-auto ${className}`}>
        {children}
      </section>
    );
  }
  return (
    <motion.section 
      id={id} 
      className={`py-24 px-6 md:px-12 max-w-7xl mx-auto ${className}`}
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

export default function App() {
  const name = "Mateus Procopio";
  const fullName = "Mateus Procopio Rodrigues da Silva";
  const [activeSection, setActiveSection] = useState("hero");
  const [scrolled, setScrolled] = useState(false);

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

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-200 font-sans antialiased overflow-x-hidden">
      <CustomCursor />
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
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-2xl">
        <div className={`rounded-full px-6 py-3 flex items-center justify-between border transition-all duration-300 ${scrolled ? 'bg-[#050505]/80 backdrop-blur-md border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]' : 'bg-black/40 backdrop-blur-xl border-white/5'}`}>
          <div className="flex items-center gap-2 mx-auto md:mx-0">
            <motion.button 
              onClick={(e) => handleNavClick(e as any, "hero")}
              whileHover={{ scale: 1.05 }}
              className="font-display font-bold text-2xl text-emerald-500 tracking-widest uppercase"
            >
              MP
            </motion.button>
            <PixelDevTag />
          </div>
          <div className="hidden md:flex gap-1 md:gap-4">
            {navItems.map((item) => (
              <button 
                key={item.id}
                onClick={(e) => handleNavClick(e as any, item.id)} 
                className={`relative px-3 py-1 text-xs md:text-sm font-medium transition-all duration-300 rounded-full group ${
                  activeSection === item.id 
                    ? "text-white" 
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {item.label}
                <div className={`absolute -bottom-1 left-1/2 w-4 h-0.5 bg-emerald-500 rounded-full transition-all duration-300 -translate-x-1/2 scale-x-0 ${activeSection !== item.id ? 'group-hover:scale-x-100' : ''}`} />
                {activeSection === item.id && (
                  <motion.div 
                    layoutId="activeNav"
                    className="absolute inset-0 bg-emerald-500/20 border border-emerald-500/30 rounded-full -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <Section id="hero" className="pt-48 pb-32 flex flex-col items-center text-center relative min-h-screen justify-center" noAnimation>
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
              transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
              className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center gap-2"
            >
              <Sparkles size={12} /> Disponível para Freelance
            </motion.span>
          </div>
          
          <h1 className="text-5xl md:text-8xl font-display font-bold tracking-tight mb-8 bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent leading-[0.9] uppercase">
            <motion.span 
              className="block"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
            >
              Mateus
            </motion.span>
            <motion.span 
              className="block"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
            >
              Procopio
            </motion.span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
            className="text-lg md:text-xl text-zinc-400 max-w-xl mx-auto mb-12 leading-relaxed font-light"
          >
            Transformando código em experiências digitais de alto impacto. Estudante de <span className="text-emerald-400 font-medium">ADS</span> & Especialista em <span className="text-blue-400 font-medium">Infraestrutura, Redes & Desenvolvimento</span>.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <motion.a 
              href="https://wa.me/5544933001120" 
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="group px-10 py-5 bg-emerald-500 text-black rounded-2xl font-bold flex items-center gap-2 transition-all shadow-[0_0_40px_rgba(16,185,129,0.2)] hover:shadow-[0_0_60px_rgba(16,185,129,0.4)]"
            >
              Vamos conversar <ArrowRight size={18} className="group-hover:translate-x-1.5 transition-transform" />
            </motion.a>
            <div className="flex gap-4">
              <motion.a whileHover={{ y: -2, scale: 1.05 }} whileTap={{ scale: 0.95 }} href="https://github.com/procopiooo" target="_blank" rel="noopener noreferrer" className="p-5 bg-zinc-900/50 border border-white/5 rounded-2xl hover:border-emerald-500/50 hover:text-emerald-400 transition-all backdrop-blur-sm hover:brightness-110">
                <Github size={22} />
              </motion.a>
              <motion.a whileHover={{ y: -2, scale: 1.05 }} whileTap={{ scale: 0.95 }} href="https://www.linkedin.com/in/mateus-procopio-2562a82b3/" target="_blank" rel="noopener noreferrer" className="p-5 bg-zinc-900/50 border border-white/5 rounded-2xl hover:border-emerald-500/50 hover:text-emerald-400 transition-all backdrop-blur-sm hover:brightness-110">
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
        <div className="grid lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px w-12 bg-emerald-500/50"></div>
              <span className="text-emerald-500 font-mono text-sm tracking-widest uppercase">Sobre Mim</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight">
              Construindo o futuro da web com <span className="text-emerald-500">precisão</span> e criatividade.
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed mb-10 font-light">
              Meu nome é <span className="text-white font-display font-bold uppercase tracking-wider">{fullName}</span>. Atualmente mergulhado no mundo do desenvolvimento de sistemas e infraestrutura de redes, busco a excelência técnica em cada projeto. Com sólida experiência em <span className="text-emerald-400">Servidores Linux, Mikrotik e Virtualização Proxmox</span>, uno o poder do desenvolvimento com a robustez da infraestrutura para criar soluções completas e resilientes.
            </p>
            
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
                  src="/profile.png" 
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
            className="group p-10 rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-emerald-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(16,185,129,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-emerald-500 group-hover:text-black transition-all duration-500">
                <GraduationCap size={32} />
              </div>
              <span className="text-emerald-500 font-mono text-xs mb-2 block">Graduação</span>
              <h3 className="text-2xl font-bold mb-4">Análise e Desenvolvimento de Sistemas</h3>
              <p className="text-zinc-300 font-medium mb-6">Faculdade Descomplica</p>
              <p className="text-zinc-500 leading-relaxed font-light">
                Foco em arquitetura de sistemas, desenvolvimento ágil e tecnologias emergentes do ecossistema de software.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <GraduationCap size={120} />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -6 }}
            className="group p-10 rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500">
                <Cpu size={32} />
              </div>
              <span className="text-blue-500 font-mono text-xs mb-2 block">Especialização</span>
              <h3 className="text-2xl font-bold mb-4">Analista de Redes</h3>
              <p className="text-blue-300 font-medium mb-6">Forum Telecom</p>
              <p className="text-zinc-500 leading-relaxed font-light">
                Especialista em Redes, Mikrotik e Linux, focado em infraestrutura crítica e conectividade.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Server size={120} />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -6 }}
            className="group p-10 rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-emerald-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(16,185,129,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-emerald-500 group-hover:text-black transition-all duration-500">
                <Activity size={32} />
              </div>
              <span className="text-emerald-500 font-mono text-xs mb-2 block">Monitoramento</span>
              <h3 className="text-2xl font-bold mb-4">Zabbix 7 + Grafana</h3>
              <p className="text-emerald-300 font-medium mb-6">Observabilidade</p>
              <p className="text-zinc-500 leading-relaxed font-light">
                Implementação de dashboards avançados e monitoramento de infraestrutura em tempo real para alta disponibilidade.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Activity size={120} />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ y: -6 }}
            className="group p-10 rounded-[3rem] bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)] cursor-default block"
          >
            <div className="relative z-10">
              <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-500 group-hover:text-black transition-all duration-500">
                <Layers size={32} />
              </div>
              <span className="text-blue-500 font-mono text-xs mb-2 block">Infraestrutura</span>
              <h3 className="text-2xl font-bold mb-4">Servidores e Proxmox</h3>
              <p className="text-blue-300 font-medium mb-6">Virtualização</p>
              <p className="text-zinc-500 leading-relaxed font-light">
                Gestão de ambientes virtualizados com Proxmox, incluindo ownCloud, Speedtest, pfSense e instalação de Ubuntu Server.
              </p>
            </div>
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <Layers size={120} />
            </div>
          </motion.div>
        </div>
      </Section>

      {/* Projects Section */}
      <Section id="projetos" className="relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div>
            <span className="text-emerald-500 font-mono text-sm tracking-[0.3em] uppercase mb-4 block">Portfolio</span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight">Projetos Recentes</h2>
          </div>
          <motion.a 
            href="https://github.com/procopiooo" 
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ x: 5 }}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors font-medium text-sm group"
          >
            Explorar GitHub <ArrowRight size={18} className="text-emerald-500 group-hover:translate-x-1 transition-transform" />
          </motion.a>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              title: "HomeNet Telecom",
              tag: "Sistema",
              tech: "Telecom",
              desc: "Sistema de gestão desenvolvido para a HomeNet Telecom. Atualmente em fase de desenvolvimento ativo, com foco em otimizar processos internos e o atendimento ao cliente do provedor.",
              image: "/homenetsys.png",
              instagram: "https://www.instagram.com/homenetprovedor?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==",
              isEmpty: false
            },
            {
              title: "ZDR Play",
              tag: "Web",
              tech: "Plataforma",
              desc: "Plataforma web ZDR Play. Acesse para conferir o projeto em funcionamento.",
              image: "/ZDRPlay.png",
              link: "https://zdplay.vercel.app/",
              isEmpty: false
            },
            { isEmpty: true }
          ].map((project, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -6 }}
              className="group relative block"
            >
              {project.isEmpty ? (
                <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden border border-white/5 bg-zinc-900/40 hover:bg-zinc-900/80 hover:border-emerald-500/20 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(16,185,129,0.05)]">
                  {/* Placeholder para futuro projeto */}
                </div>
              ) : (
                <>
                  <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden border border-white/5 bg-zinc-900 mb-6 group-hover:border-emerald-500/30 group-hover:shadow-[0_8px_30px_rgba(16,185,129,0.1)] transition-all duration-300">
                    <img 
                      src={project.image} 
                      alt={project.title} 
                      className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-300"></div>
                    
                    <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                      <div className="flex gap-2">
                        {project.instagram && (
                          <motion.a whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} href={project.instagram} target="_blank" rel="noopener noreferrer" className="p-3 bg-white text-black rounded-xl hover:bg-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all">
                            <Instagram size={18} />
                          </motion.a>
                        )}
                        {project.link && (
                          <motion.a whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} href={project.link} target="_blank" rel="noopener noreferrer" className="p-3 bg-white text-black rounded-xl hover:bg-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all">
                            <ExternalLink size={18} />
                          </motion.a>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="px-2">
                    <div className="flex gap-3 mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">{project.tag}</span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">{project.tech}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2 group-hover:text-emerald-500 transition-colors">{project.title}</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed font-light">
                      {project.desc}
                    </p>
                  </div>
                </>
              )}
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Contact Section */}
      <Section id="contato" className="relative overflow-hidden rounded-[4rem] bg-zinc-900/50 border border-white/5 my-20">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-full h-full bg-emerald-500/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        </div>
        
        <div className="relative z-10 max-w-3xl mx-auto text-center py-12">
          <span className="text-emerald-500 font-mono text-sm tracking-[0.3em] uppercase mb-8 block">Contato</span>
          <h2 className="text-5xl md:text-7xl font-black mb-10 tracking-tighter leading-tight">
            Vamos criar algo <span className="italic font-serif text-emerald-500">extraordinário</span>?
          </h2>
          
          <div className="flex flex-col items-center gap-8">
            <motion.a 
              href="mailto:mateus22rodrigues@gmail.com" 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="group relative px-12 py-6 bg-white text-black rounded-[2rem] font-black text-xl flex items-center gap-4 overflow-hidden shadow-lg hover:shadow-[0_0_40px_rgba(16,185,129,0.3)] transition-shadow"
            >
              <div className="absolute inset-0 bg-emerald-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              <span className="relative z-10 flex items-center gap-4 group-hover:text-white transition-colors">
                <Mail size={24} /> Me envie um e-mail
              </span>
            </motion.a>
            
            <div className="flex flex-wrap justify-center gap-8 mt-4">
              <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} href="https://www.linkedin.com/in/mateus-procopio-2562a82b3/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-all font-mono text-sm tracking-widest uppercase hover:brightness-125">
                <Linkedin size={18} className="text-emerald-500" /> LinkedIn
              </motion.a>
              <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} href="https://github.com/procopiooo" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-all font-mono text-sm tracking-widest uppercase hover:brightness-125">
                <Github size={18} className="text-emerald-500" /> GitHub
              </motion.a>
            </div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 text-center relative">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <span className="font-display font-bold text-3xl text-emerald-500 uppercase tracking-widest">MP</span>
          <p className="text-zinc-500 text-sm font-light">
            © {new Date().getFullYear()} <span className="font-display font-medium uppercase tracking-wider">Mateus Procopio</span>. Todos os direitos reservados.
          </p>
          <div className="flex gap-6">
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href="mailto:mateus22rodrigues@gmail.com" className="text-zinc-500 hover:text-white transition-colors"><Mail size={20} /></motion.a>
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href="https://github.com/procopiooo" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors"><Github size={20} /></motion.a>
            <motion.a whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} href="https://www.linkedin.com/in/mateus-procopio-2562a82b3/" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors"><Linkedin size={20} /></motion.a>
          </div>
        </div>
      </footer>
      </motion.div>
    </div>
  );
}
