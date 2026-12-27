import React, { ReactNode, useState, useEffect, useRef, lazy, Suspense } from "react";
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ProjectCarousel } from "./components/ProjectCarousel";
import { NetworkBackground } from "./components/NetworkBackground";
import { ClientsPath } from "./components/ClientsPath";
import { HeroMonogram } from "./components/HeroMonogram";
import { TerminalHeading, HudCorners, GlitchOnView, CursorTrail, NetworkStatus, ActiveCardsOnScroll } from "./components/futuristic";
import {
  Reveal,
  SplitHeading,
  DrawLine,
  Magnetic,
  Tilt,
  ScrollProgress,
  CursorSpotlight,
  Marquee,
} from "./components/motion";
import Markdown from "react-markdown";
import { supabase } from "./lib/supabase";
import { 
  PortfolioContent, 
  ExperienceItem,
  Client,
  DEFAULT_EDUCATION, 
  DEFAULT_EXPERIENCE 
} from "./types/portfolio";

const AdminPanel = lazy(() => import("./components/AdminPanel").then(m => ({ default: m.AdminPanel })));
import { 
  Linkedin, 
  Mail, 
  ArrowRight,
  ArrowUpRight,
  Copy,
  Check,
  Download
} from "lucide-react";

const Section = ({ children, id, className = "" }: { children: ReactNode, id?: string, className?: string }) => (
  <section id={id} className={`relative border-t border-white/[0.07] py-16 sm:py-20 md:py-28 px-6 sm:px-10 md:px-16 lg:px-24 max-w-7xl mx-auto w-full box-border ${className}`}>
    {children}
  </section>
);

const TECH_STACK = [
  "React",
  "TypeScript",
  "Node.js",
  "Tailwind CSS",
  "Supabase",
  "PostgreSQL",
  "MikroTik RouterOS",
  "Linux",
  "Proxmox VE",
  "Zabbix",
  "Grafana",
  "Docker",
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const WHATSAPP_URL = "https://wa.me/5544933001120?text=Ol%C3%A1%20Mateus!%20Vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto.";

export default function App() {
  const [route, setRoute] = useState<"home" | "admin">(() => {
    if (typeof window !== "undefined") {
      const p = window.location.pathname.toLowerCase();
      if (p === "/admin" || p === "/admin/") return "admin";
    }
    return "home";
  });

  const [scrolled, setScrolled] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  // A malha de fundo do site para enquanto o Hero (que tem a própria malha) está na tela
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    if (route !== "home") return;
    const hero = document.getElementById("hero");
    if (!hero) {
      setHeroVisible(false);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(hero);
    return () => io.disconnect();
  }, [route]);

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname.toLowerCase();
      if (p === "/admin" || p === "/admin/") {
        setRoute("admin");
      } else {
        setRoute("home");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateTo = (newRoute: "home" | "admin") => {
    if (newRoute === "admin") {
      window.history.pushState(null, "", "/admin");
      setRoute("admin");
      window.scrollTo(0, 0);
    } else {
      window.history.pushState(null, "", "/");
      setRoute("home");
      window.scrollTo(0, 0);
    }
  };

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
    async function fetchClients() {
      try {
        const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: true });
        if (error) throw error;
        if (Array.isArray(data)) setClients(data as Client[]);
      } catch {
        // Tabela ainda não criada ou sem conexão: a seção de clientes simplesmente não aparece
        setClients([]);
      }
    }
    fetchClients();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const savedExperiences = content?.contacts?.experience ?? content?.experience;
  const experienceItems = Array.isArray(savedExperiences) 
    ? savedExperiences 
    : DEFAULT_EXPERIENCE;

  const navItems = [
    { id: "sobre", label: "Sobre" },
    ...(experienceItems.length > 0 ? [{ id: "experiencia", label: "Experiência" }] : []),
    { id: "formacao", label: "Formação" },
    { id: "projetos", label: "Projetos" },
    { id: "clientes", label: "Clientes" },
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
    navigateTo("admin");
  };

  const educationItems = (content?.education && content.education.length > 0) 
    ? content.education 
    : DEFAULT_EDUCATION;

  const hasCustomAbout = Boolean(
    content?.about_text &&
    content.about_text.trim() !== "" &&
    content.about_text.trim() !== "Sou um desenvolvedor apaixonado por tecnologia..."
  );

  // Dedicated Admin Page View
  if (route === "admin") {
    return (
      <Suspense fallback={
        <div className="min-h-screen bg-[#080b11] text-[#f4f7f6] flex flex-col items-center justify-center p-6">
          <div className="w-10 h-10 border-3 border-[#12cdb7] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="font-mono text-xs text-zinc-400">Carregando Painel Administrativo...</p>
        </div>
      }>
        <AdminPanel onBack={() => navigateTo("home")} />
      </Suspense>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative min-h-screen bg-[#080b11] text-[#f4f7f6] selection:bg-[#12cdb7] selection:text-[#080b11] font-sans antialiased overflow-x-clip w-full">
      {/* Camadas de atmosfera: grade técnica, granulação e luz que segue o cursor */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 technical-grid" />
      {/* Malha de rede viva no fundo do site inteiro (para enquanto o Hero, que tem a sua, está na tela) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <NetworkBackground density={0.6} paused={heroVisible} className="opacity-60 md:opacity-30" />
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] film-grain hidden md:block" />
      {/* Linhas de varredura sutis + faixa de luz descendo */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[71] scanlines" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[71] scan-band" />
      <CursorSpotlight />
      <CursorTrail />
      <ActiveCardsOnScroll />
      <ScrollProgress />

      <div className="relative z-[2] w-full">
        {/* Fixed Top Header: Name on the left and "Meu WhatsApp" button on the right stay visible on scroll */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: EASE_OUT }}
          className="fixed top-0 left-0 right-0 z-50 px-6 sm:px-10 md:px-16 lg:px-24 py-5 sm:py-7 pointer-events-none"
        >
          <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
            <a
              href="#hero"
              onClick={(e) => handleNavClick(e, "hero")}
              className="pointer-events-auto group inline-block [perspective:600px] font-sans text-sm sm:text-base font-semibold tracking-tight text-[#f4f7f6] hover:text-[#4ef0dc] transition-colors drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#12cdb7]"
            >
              <span className="inline-block origin-center transition-transform duration-300 ease-in-out [transform-style:preserve-3d] group-hover:[transform:rotateX(360deg)]">
                Mateus Procópio
              </span>
            </a>

            <nav
              aria-label="Navegação principal"
              className={`hidden md:flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#080b11]/55 px-2 py-1.5 backdrop-blur-md transition-[opacity,transform] duration-300 ${
                scrolled ? "opacity-0 -translate-y-2 pointer-events-none" : "opacity-100 translate-y-0 pointer-events-auto"
              }`}
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => handleNavClick(e, item.id)}
                  className="group relative rounded-full px-3.5 lg:px-4 py-2 text-xs lg:text-sm font-medium text-zinc-400 hover:text-[#f4f7f6] transition-colors cursor-pointer"
                >
                  <span className="absolute inset-0 rounded-full bg-white/[0.06] opacity-0 scale-90 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-hover:scale-100" aria-hidden="true" />
                  <span className="relative">{item.label}</span>
                </button>
              ))}
            </nav>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Entrar em contato via WhatsApp"
              className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#080b11]/80 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-[#f4f7f6] backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.55)] transition-[border-color,background-color,color,transform] duration-200 hover:border-[#12cdb7]/60 hover:bg-[#12cdb7]/[0.08] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#12cdb7]"
            >
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#12cdb7]" aria-hidden="true" />
              <span>Meu WhatsApp</span>
            </a>
          </div>
        </motion.header>

        <HeroSection
          onNavigate={handleNavClick}
        />

        {/* Faixa de tecnologias */}
        <div className="relative border-t border-white/[0.07] bg-[#080b11]/60 py-7 sm:py-9">
          <Marquee items={TECH_STACK} />
        </div>

      {/* About Section — Architectural Two-Column Layout */}
      <Section id="sobre">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start w-full">
          <div className="lg:col-span-7 w-full min-w-0">
            <GlitchOnView>
              <SplitHeading
                text="Desenvolvimento de sistemas aliado a uma base sólida em infraestrutura."
                className="font-display text-2xl sm:text-4xl md:text-5xl font-bold mb-6 leading-[1.1] tracking-tight text-[#f4f7f6] text-balance"
                stagger={0.035}
              />
            </GlitchOnView>

            <Reveal delay={0.15}>
              <div className="text-zinc-300 text-sm sm:text-base md:text-lg leading-relaxed mb-5 font-normal text-pretty max-w-[64ch]">
                {hasCustomAbout ? (
                  <div className="prose prose-invert max-w-none prose-p:text-zinc-300 prose-p:font-normal w-full overflow-hidden">
                    <Markdown>{content?.about_text}</Markdown>
                  </div>
                ) : (
                  <p>
                    Sou <strong className="text-[#f4f7f6] font-semibold">Mateus Procópio Rodrigues da Silva</strong>, estudante de Análise e Desenvolvimento de Sistemas com atuação focada em desenvolvimento web full-stack e conhecimentos fundamentais em infraestrutura de TI e redes.
                  </p>
                )}
              </div>
            </Reveal>

            {!hasCustomAbout && (
              <Reveal delay={0.25}>
                <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-10 font-normal text-pretty max-w-[64ch]">
                  No desenvolvimento, construo aplicações web sob medida com React, TypeScript, Node.js e PostgreSQL. Na área de infraestrutura e redes (Linux, MikroTik, Proxmox e Zabbix), conto com uma base prática em constante evolução — e total disposição para estudar demandas específicas e construir parcerias sólidas.
                </p>
              </Reveal>
            )}

            {/* Architectural Columns: Primary ADS (Brand Petrol-Teal Top Rule) + Secondary Infra (Platinum-Slate Top Rule) */}
            <div className="grid sm:grid-cols-2 gap-5 sm:gap-6 pt-2 w-full">
              <Reveal delay={0.1} className="glass glass-hover group relative min-w-0 rounded-2xl p-6 sm:p-7">
                <HudCorners />
                <DrawLine className="h-[2px] w-full bg-[#12cdb7] mb-5" />
                <h3 className="font-display text-base sm:text-lg font-bold text-[#f4f7f6] mb-2">
                  Análise e Desenvolvimento de Sistemas
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty mb-4">
                  Sites institucionais de alta conversão, plataformas web, sistemas de gestão interna e automações integradas via API.
                </p>
                <p className="font-mono text-[11px] sm:text-xs text-[#4ef0dc] leading-relaxed">
                  React.js &middot; TypeScript &middot; Node.js &middot; Tailwind CSS &middot; Supabase &amp; PostgreSQL &middot; REST APIs &middot; Telegram Bot API &middot; Git
                </p>
              </Reveal>

              <Reveal delay={0.22} className="glass glass-hover group relative min-w-0 rounded-2xl p-6 sm:p-7">
                <HudCorners />
                <DrawLine className="h-[2px] w-full bg-zinc-600 mb-5" delay={0.15} />
                <h3 className="font-display text-base sm:text-lg font-bold text-[#f4f7f6] mb-2">
                  Base em Infraestrutura &amp; Redes
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty mb-4">
                  Conhecimento fundamental e prático em servidores, virtualização e monitoramento. Se o projeto exigir, aprofundo os estudos necessários para evoluirmos juntos.
                </p>
                <p className="font-mono text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
                  MikroTik RouterOS &middot; Linux (Ubuntu/Debian) &middot; Proxmox VE &middot; Zabbix 7 &middot; Grafana &middot; Docker &middot; pfSense &middot; VLANs
                </p>
              </Reveal>
            </div>
          </div>

          {/* Right Column: Clean Unobstructed Portrait Photo */}
          <div className="lg:col-span-5 relative w-full min-w-0 mt-4 lg:mt-0">
            <PortraitReveal src={content?.profile_image} />
          </div>
        </div>
      </Section>

      {/* Experience Section — Professional Trajectory & Where I Worked */}
      {experienceItems.length > 0 && (
        <Section id="experiencia">
          <SectionHeader
            title="Trajetória & Onde Atuei"
            description="Experiência prática em desenvolvimento de sistemas web, modernização de interfaces e infraestrutura de TI."
          />
          <ExperienceTimeline items={experienceItems} />
        </Section>
      )}

      {/* Education & Certifications Section — Editorial Qualification Ledger */}
      <Section id="formacao">
        <SectionHeader
          title="Formação & Capacitações"
          description="Graduação em Análise e Desenvolvimento de Sistemas acompanhada de estudos práticos em redes, virtualização e monitoramento."
        />

        <div className="flex flex-col gap-4 sm:gap-5 w-full">
          {educationItems.map((item, index) => {
            const isPrimaryDegree = index === 0;
            return (
              <Reveal
                key={item.id || index}
                delay={index * 0.08}
                y={20}
                className="glass glass-hover group relative overflow-hidden rounded-2xl"
              >
                <HudCorners />
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[2px] origin-top scale-y-0 bg-[#12cdb7] transition-transform duration-500 ease-out group-hover:scale-y-100"
                />
                <div className="py-6 sm:py-8 px-6 sm:px-8 group-hover:pl-8 md:group-hover:pl-10 grid md:grid-cols-12 gap-3 md:gap-8 items-baseline transition-[padding] duration-500 ease-out">
                  {/* Left Column: Institution & Status */}
                  <div className="md:col-span-4 flex flex-col gap-1">
                    <span className={`font-sans text-sm sm:text-base font-semibold ${isPrimaryDegree ? "text-[#4ef0dc]" : "text-zinc-200"}`}>
                      {item.school}
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      {item.status}
                    </span>
                  </div>

                  {/* Middle Column: Course Title */}
                  <div className="md:col-span-4">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#f4f7f6] leading-snug text-balance transition-colors duration-300 group-hover:text-[#4ef0dc]">
                      {item.course}
                    </h3>
                  </div>

                  {/* Right Column: Description */}
                  <div className="md:col-span-4">
                    <p className="text-zinc-400 leading-relaxed font-normal text-xs sm:text-sm text-pretty">
                      {item.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* Projects Section */}
      <section id="projetos" className="py-16 sm:py-20 md:py-28 px-4 sm:px-8 md:px-10 lg:px-12 max-w-[1600px] mx-auto w-full box-border border-t border-white/[0.07] relative">
        <SectionHeader
          title="Projetos em Destaque"
          description="Role para explorar cada sistema empilhado ou clique nas abas superiores para alternar entre os projetos."
          large
        />

        <ProjectCarousel />
      </section>

      {/* Clients Section — caminho em "S" com um ponto para cada cliente */}
      <Section id="clientes">
        <SectionHeader
          title="Quem confia no meu trabalho"
          description={clients.length > 0
            ? "Empresas e parceiros que já contaram com meus sistemas e soluções. Cada novo cliente vira mais um ponto neste caminho."
            : "Este caminho cresce a cada parceria. O próximo ponto pode ser o seu projeto."}
        />
        <ClientsPath clients={clients} />
      </Section>

      {/* Contact Section — High-Contrast Architectural Closing */}
      <Section id="contato">
        <Reveal y={40}>
          <div className="glass glass-hover glow-border group relative overflow-hidden rounded-2xl sm:rounded-3xl px-6 sm:px-12 md:px-16 py-12 sm:py-16 md:py-20">
            <HudCorners />
            <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#12cdb7]/15 blur-3xl" />

            <div className="relative max-w-3xl">
              <SplitHeading
                text="Vamos conversar sobre o seu próximo projeto?"
                className="font-display text-2xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 tracking-tight leading-[1.08] text-[#f4f7f6] text-balance"
                stagger={0.05}
              />
              <Reveal delay={0.2}>
                <p className="text-zinc-400 text-sm sm:text-base max-w-xl mb-8 sm:mb-10 leading-relaxed text-pretty">
                  Disponível para desenvolvimento de sistemas web sob medida, aprendizado conjunto em demandas de infraestrutura e parcerias técnicas.
                </p>
              </Reveal>

              <Reveal delay={0.3}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                  <Magnetic>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Entrar em contato via WhatsApp com Mateus Procópio"
                      className="group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-[#f4f7f6] px-7 sm:px-9 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold tracking-wide text-[#080b11] shadow-[0_10px_40px_-10px_rgba(18, 205, 183,0.6)] transition-[background-color,transform] duration-200 hover:bg-[#4ef0dc] active:scale-[0.98]"
                    >
                      <span className="live-dot h-2 w-2 rounded-full bg-[#087a70]" aria-hidden="true" />
                      <span>Chamar no WhatsApp</span>
                      <ArrowUpRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </Magnetic>

                  <Magnetic strength={0.2}>
                    <a
                      href="/curriculo-mateus-procopio.pdf"
                      download="Curriculo-Mateus-Procopio.pdf"
                      aria-label="Baixar Currículo em formato PDF"
                      className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-6 sm:px-7 py-3.5 sm:py-4 text-xs sm:text-sm font-medium text-[#f4f7f6] transition-colors hover:border-[#12cdb7]/60 hover:bg-[#12cdb7]/[0.08]"
                    >
                      <Download size={15} aria-hidden="true" className="text-[#4ef0dc] transition-transform duration-200 group-hover:translate-y-0.5" />
                      <span>Currículo (PDF)</span>
                    </a>
                  </Magnetic>
                </div>
              </Reveal>

              <Reveal delay={0.4}>
                <div className="mt-10 pt-8 border-t border-white/10 flex flex-wrap items-center gap-6 sm:gap-10">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(content?.contacts?.email || "mateus22rodrigues@gmail.com");
                      setCopiedEmail(true);
                      setTimeout(() => setCopiedEmail(false), 2500);
                    }}
                    aria-live="polite"
                    className="inline-flex min-h-11 items-center gap-2 text-zinc-300 hover:text-[#f4f7f6] transition-colors font-mono text-xs sm:text-sm group cursor-pointer break-all text-left"
                    title="Copiar e-mail"
                    aria-label="Copiar endereço de e-mail de Mateus Procópio"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {copiedEmail ? (
                        <motion.span
                          key="copied"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Check size={15} aria-hidden="true" className="text-[#4ef0dc] shrink-0" />
                          <span className="text-[#4ef0dc] font-medium">E-mail copiado</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="email"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="inline-flex items-center gap-2"
                        >
                          <Mail size={15} aria-hidden="true" className="text-[#12cdb7] shrink-0" />
                          <span>{content?.contacts?.email || "mateus22rodrigues@gmail.com"}</span>
                          <Copy size={13} aria-hidden="true" className="text-zinc-500 group-hover:text-[#4ef0dc] transition-colors ml-0.5 shrink-0" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>

                  <a
                    href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Perfil do LinkedIn"
                    className="group inline-flex min-h-11 items-center gap-2 text-zinc-300 hover:text-[#f4f7f6] transition-colors font-mono text-xs sm:text-sm"
                  >
                    <Linkedin size={15} aria-hidden="true" className="text-[#12cdb7] shrink-0" />
                    <span>LinkedIn</span>
                    <ArrowUpRight size={13} aria-hidden="true" className="text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Footer */}
      <footer className="py-12 sm:py-16 border-t border-white/[0.07] text-center relative w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 md:px-16 lg:px-24 flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8 w-full">
          <a 
            href="#hero"
            onClick={(e) => handleNavClick(e, "hero")}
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
              className="h-16 sm:h-20 md:h-24 w-auto object-contain select-none transition-[opacity,transform] duration-300 group-hover:opacity-85 group-hover:scale-[1.03]" 
            />
          </a>
          <p className="text-zinc-500 text-xs font-mono tracking-wide px-2 break-words">
            © 2026 Mateus Procópio. Todos os direitos reservados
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
              className="cursor-pointer opacity-15 hover:opacity-100 focus:opacity-100 transition-opacity text-[#12cdb7]"
              title="Acesso Admin"
              aria-label="Acesso ao Painel Administrativo"
            >.</span>
          </p>
          <NetworkStatus className="md:order-none" />
          <div className="flex gap-2">
            <a href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-500 hover:text-[#f4f7f6] hover:bg-white/[0.05] transition-colors" aria-label="Enviar e-mail"><Mail size={18} aria-hidden="true" /></a>
            <a href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-500 hover:text-[#f4f7f6] hover:bg-white/[0.05] transition-colors" aria-label="Perfil no LinkedIn"><Linkedin size={18} aria-hidden="true" /></a>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button */}
      <AnimatePresence>
        {scrolled && (
          <motion.button
            type="button"
            key="back-to-top"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Voltar ao topo"
            className="fixed right-5 sm:right-8 bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:bottom-8 z-40 p-3 rounded-full bg-[#0c1018]/90 hover:bg-[#131926] border border-white/15 hover:border-[#12cdb7]/60 text-[#f4f7f6] shadow-[0_8px_25px_rgba(0,0,0,0.6)] backdrop-blur-md transition-colors group cursor-pointer"
          >
            <ArrowRight size={17} aria-hidden="true" className="-rotate-90 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
      </div>
    </div>
    </MotionConfig>
  );
}

/* ==========================================================================
   Seções auxiliares
   ========================================================================== */

function SectionHeader({ title, description, large = false }: { title: string; description: string; large?: boolean }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 sm:mb-16">
      <GlitchOnView>
      <SplitHeading
        text={title}
        className={`font-display ${large ? "text-2xl sm:text-4xl md:text-5xl lg:text-6xl" : "text-2xl sm:text-4xl md:text-5xl"} font-bold tracking-tight text-[#f4f7f6] text-balance`}
      />
      </GlitchOnView>
      <Reveal delay={0.2} className="max-w-md">
        <p className="text-zinc-400 text-xs sm:text-sm font-normal leading-relaxed text-pretty">
          {description}
        </p>
      </Reveal>
    </div>
  );
}

function HeroSection({
  onNavigate,
}: {
  onNavigate: (e: React.MouseEvent, id: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -110]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE_OUT },
  });

  return (
    <section
      ref={ref}
      id="hero"
      aria-label="Apresentação principal"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#080b11] text-[#f4f7f6] flex flex-col justify-between px-6 sm:px-10 md:px-16 lg:px-24 pt-6 pb-4 sm:pt-8 sm:pb-5 md:pt-8 md:pb-6"
    >
      {/* Subtle ambient lighting grounded in dark slate and restrained brand petrol-teal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(30,41,59,0.38)_0%,rgba(18, 205, 183,0.09)_38%,rgba(8,11,17,0)_72%)] md:bg-[radial-gradient(circle_at_50%_38%,rgba(30,41,59,0.34)_0%,rgba(18, 205, 183,0.04)_38%,rgba(8,11,17,0)_72%)]"
      />

      {/* Halo de luz "respirando" atrás do título */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 h-[55vmin] w-[55vmin] rounded-full bg-[#12cdb7]/[0.08] blur-[90px]"
        animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Malha de rede animada: protagonista no celular, discreta no desktop atrás da foto */}
      <NetworkBackground className="z-[5] opacity-100 md:opacity-50 lg:opacity-35" />

      {/* Top spacer for fixed header alignment */}
      <div className="h-8 sm:h-10" aria-hidden="true" />

      {/* Center of the Screen: Vertically centered on both mobile and desktop */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-20 my-auto flex flex-col items-center text-center lg:items-start lg:text-left w-full max-w-5xl lg:max-w-7xl mx-auto py-4 sm:py-6 md:py-8"
      >
        {/* Subtle top greeting tag */}
        <motion.p
          {...fadeUp(0.15)}
          className="mb-3.5 sm:mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-1.5 text-xs sm:text-sm font-normal text-zinc-300 tracking-wide backdrop-blur-sm"
        >
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#12cdb7]" aria-hidden="true" />
          <span className="font-mono text-[#4ef0dc]" aria-hidden="true">~$</span>
          <span>Olá, eu sou Mateus Procópio</span>
        </motion.p>

        {/* Grandiose 2-line H1: "desenvolvedor full-stack" (solid white) + "& sistemas web" (hollow stroke) */}
        <h1 className="font-display font-extrabold tracking-tight leading-[0.98] select-none text-balance" aria-label="desenvolvedor full-stack & sistemas web">
          <TerminalHeading
            lines={[
              {
                text: "desenvolvedor full-stack",
                wrapperClassName: "block pb-[0.06em]",
                className: "text-[clamp(1.85rem,5.4vw,5.25rem)] lg:text-[clamp(2.4rem,3.7vw,4.4rem)] text-[#f4f7f6] lowercase",
              },
              {
                text: "& sistemas web",
                wrapperClassName: "block pb-[0.06em] mt-1.5 sm:mt-2",
                className: "hollow-sheen text-[clamp(2rem,6vw,5.75rem)] lg:text-[clamp(2.6rem,4.1vw,4.9rem)] text-transparent lowercase [-webkit-text-stroke:1.25px_rgba(244,247,246,0.82)] sm:[-webkit-text-stroke:1.75px_rgba(244,247,246,0.85)] md:[-webkit-text-stroke:2px_rgba(244,247,246,0.88)]",
              },
            ]}
          />
        </h1>

        {/* Short subtitle */}
        <motion.p
          {...fadeUp(0.75)}
          className="mt-3.5 sm:mt-6 max-w-xl lg:max-w-md xl:max-w-xl text-sm sm:text-base md:text-lg font-normal text-zinc-400 leading-relaxed text-pretty"
        >
          Sistemas web, infraestrutura e experiências digitais.
        </motion.p>

        {/* Solid and elegant CTA button */}
        <motion.div {...fadeUp(0.9)} className="mt-5 sm:mt-8">
          <Magnetic>
            <a
              href="#projetos"
              onClick={(e) => onNavigate(e, "projetos")}
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-[#f4f7f6] px-7 sm:px-9 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold tracking-wide text-[#080b11] shadow-[0_10px_40px_-8px_rgba(18, 205, 183,0.45)] transition-[background-color,transform] duration-200 hover:bg-[#4ef0dc] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#12cdb7]"
            >
              <span>Veja meus trabalhos</span>
              <ArrowRight size={16} aria-hidden="true" className="rotate-90 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </Magnetic>
        </motion.div>
      </motion.div>

      {/* Lado direito: monograma MP animado (só desktop, lg+) no lugar da antiga foto */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, delay: 0.3, ease: EASE_OUT }}
        style={{ y: photoY }}
        className="hidden lg:block pointer-events-auto select-none absolute right-[max(2%,calc((100%-80rem)/2))] top-1/2 -translate-y-1/2 z-10 w-[min(32vw,480px)]"
      >
        <Tilt max={8}>
          <HeroMonogram className="w-full" />
        </Tilt>
      </motion.div>

      {/* Hero Footer: Discreet location line */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.1 }}
        className="relative z-20 flex items-center justify-center sm:justify-start w-full max-w-7xl mx-auto pt-3.5 sm:pt-4"
      >
        <DrawLine className="absolute top-0 left-0 right-0 h-px bg-white/[0.08]" delay={1} />
        <p className="font-mono text-[11px] sm:text-xs tracking-wider text-zinc-400 flex items-center gap-2">
          <span className="font-medium text-zinc-300">Tecnologia que Conecta</span>
          <span className="text-[#12cdb7]" aria-hidden="true">&bull;</span>
          <span>Goioerê, PR</span>
        </p>
      </motion.div>
    </section>
  );
}

function PortraitReveal({ src }: { src?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="mx-auto max-w-sm lg:max-w-none">
      <motion.div
        initial={{ clipPath: reduce ? "inset(0% 0% 0% 0% round 24px)" : "inset(100% 0% 0% 0% round 24px)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)" }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 1.3, ease: EASE_OUT }}
        className="aspect-[4/5] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-[#0c1018] relative flex items-center justify-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
      >
        <motion.img
          initial={{ scale: reduce ? 1 : 1.18 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 1.6, ease: EASE_OUT }}
          src={src || "/profile.webp"}
          onError={(e) => {
            if (e.currentTarget.src.endsWith('/profile.webp')) {
              e.currentTarget.src = '/profile.png';
            }
          }}
          alt="Mateus Procópio"
          width={480}
          height={600}
          className="w-full h-full object-cover object-top"
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080b11]/55 via-transparent to-transparent pointer-events-none" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={ref} className="relative w-full pl-6 sm:pl-10">
      {/* Trilho da linha do tempo + preenchimento que acompanha a rolagem */}
      <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-px bg-white/10" />
      <motion.span
        aria-hidden="true"
        style={{ scaleY: fill }}
        className="absolute left-0 top-2 bottom-2 w-px origin-top bg-gradient-to-b from-[#4ef0dc] via-[#12cdb7] to-[#087a70]"
      />

      <div className="flex flex-col">
        {items.map((item, index) => (
          <TimelineItem key={item.id || index} item={item} />
        ))}
      </div>
    </div>
  );
}

/**
 * Um item da trajetória que aparece aos poucos, acompanhando a rolagem:
 * o nó acende, a empresa entra pela esquerda e o cargo/descrição logo em seguida.
 * Ao rolar de volta para cima, o item recua do mesmo jeito.
 */
function TimelineItem({ item }: { item: ExperienceItem }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 55%"] });

  const nodeScale = useTransform(scrollYProgress, [0, 0.35], [reduce ? 1 : 0.2, 1]);
  const nodeOpacity = useTransform(scrollYProgress, [0, 0.35], [reduce ? 1 : 0, 1]);
  const leftOpacity = useTransform(scrollYProgress, [0.1, 0.7], [reduce ? 1 : 0, 1]);
  const leftX = useTransform(scrollYProgress, [0.1, 0.7], [reduce ? 0 : -48, 0]);
  const rightOpacity = useTransform(scrollYProgress, [0.25, 1], [reduce ? 1 : 0, 1]);
  const rightY = useTransform(scrollYProgress, [0.25, 1], [reduce ? 0 : 32, 0]);

  const isCurrent = (item.period || "").toLowerCase().includes("atual") || (item.period || "").toLowerCase().includes("presente");

  return (
    <div ref={ref} className="relative py-3 sm:py-4">
      {/* Nó da linha do tempo */}
      <motion.span
        aria-hidden="true"
        style={{ scale: nodeScale, opacity: nodeOpacity }}
        className={`absolute -left-6 sm:-left-10 top-[2.6rem] sm:top-[3.4rem] -ml-1.5 h-3 w-3 rounded-full border-2 ${
          isCurrent ? "border-[#4ef0dc] bg-[#12cdb7] live-dot" : "border-zinc-500 bg-[#080b11]"
        }`}
      />
      <div className="glass glass-hover group relative rounded-2xl p-5 sm:p-7 grid md:grid-cols-12 gap-4 md:gap-8 items-start">
        <HudCorners />
        {/* Left Column: Company & Period */}
        <motion.div style={{ opacity: leftOpacity, x: leftX }} className="md:col-span-4 flex flex-col gap-1.5">
          <span className="font-sans text-base sm:text-lg font-bold text-[#f4f7f6]">
            {item.company}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-0.5 rounded-full border ${
              isCurrent 
                ? "text-[#4ef0dc] border-[#12cdb7]/40 bg-[#12cdb7]/10" 
                : "text-zinc-400 border-white/10 bg-white/[0.02]"
            }`}>
              {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-[#12cdb7] animate-pulse" aria-hidden="true" />}
              <span>{item.period}</span>
            </span>
            {item.location && (
              <span className="font-mono text-xs text-zinc-500">
                &bull; {item.location}
              </span>
            )}
          </div>
        </motion.div>

        {/* Right Column: Role, Description & Technologies */}
        <motion.div style={{ opacity: rightOpacity, y: rightY }} className="md:col-span-8 flex flex-col gap-3 min-w-0">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#4ef0dc]">
            {item.role}
          </h3>
          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed text-pretty">
            {item.description}
          </p>
          {item.technologies && item.technologies.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {item.technologies.map((tech, tIdx) => (
                <span
                  key={tIdx}
                  className="font-mono text-[11px] sm:text-xs text-zinc-300 bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-md transition-colors duration-200 hover:border-[#12cdb7]/50 hover:text-[#f4f7f6]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
