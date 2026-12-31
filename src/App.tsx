import React, { useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "motion/react";
import { ProjectCarousel } from "./components/ProjectCarousel";
import { NetworkBackground } from "./components/NetworkBackground";
import { ClientsPath } from "./components/ClientsPath";
import { HeroMonogram } from "./components/HeroMonogram";
import { TerminalHeading, HudCorners, CursorTrail, NetworkStatus, ActiveCardsOnScroll } from "./components/futuristic";
import { HorizontalHandoff, handoffScrollTargets } from "./components/handoff";
import { MonogramTag, StatusBar, MobileDock, Window, StatModule, StackTicker, NetworkModuleValue, useActiveSection } from "./components/dashboard";
import {
  Reveal,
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
} from "lucide-react";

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
    { id: "sobre", label: "Sobre", path: "/sobre" },
    ...(experienceItems.length > 0 ? [{ id: "experiencia", label: "Trajetória", path: "/trajetoria" }] : []),
    { id: "formacao", label: "Formação", path: "/formacao" },
    { id: "projetos", label: "Projetos", path: "/projetos" },
    { id: "clientes", label: "Clientes", path: "/clientes" },
    { id: "contato", label: "Contato", path: "/contato" },
  ];

  const sectionIds = ["hero", ...navItems.map((n) => n.id)];
  const activeSection = useActiveSection(sectionIds);

  const handleNavClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    // Seções dentro da passagem lateral (Sobre/Trajetória) têm posição própria na rolagem
    const handoffTarget = handoffScrollTargets[id];
    if (handoffTarget) {
      window.scrollTo({ top: handoffTarget(), behavior: "smooth" });
      window.history.pushState(null, "", window.location.pathname);
      return;
    }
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
        <div className="min-h-screen bg-[#060b13] text-[#ffffff] flex flex-col items-center justify-center p-6">
          <div className="w-10 h-10 border-3 border-[#00f0ff] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="font-mono text-xs text-zinc-400">Carregando Painel Administrativo...</p>
        </div>
      }>
        <AdminPanel onBack={() => navigateTo("home")} />
      </Suspense>
    );
  }

  const emailAddress = content?.contacts?.email || "mateus22rodrigues@gmail.com";
  const linkedinUrl = content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/";

  return (
    <MotionConfig reducedMotion="user">
    <div className="relative min-h-screen bg-[#060b13] text-[#ffffff] selection:bg-[#00f0ff] selection:text-[#060b13] font-sans antialiased overflow-x-clip w-full">
      {/* Camadas de atmosfera: grade técnica, malha de rede, granulação, varredura e cursor */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 technical-grid" />
      {/* Malha de rede viva no fundo do site inteiro (para enquanto o painel inicial, que tem a sua, está na tela) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <NetworkBackground density={0.6} paused={heroVisible} className="opacity-60 md:opacity-30" />
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] film-grain hidden md:block" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[71] scanlines" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[71] scan-band" />
      <CursorSpotlight />
      <CursorTrail />
      <ActiveCardsOnScroll />
      <ScrollProgress />

      <StatusBar items={navItems} active={activeSection} onNavigate={handleNavClick} whatsappUrl={WHATSAPP_URL} />
      <MobileDock items={navItems} active={activeSection} onNavigate={handleNavClick} />

      <main className="relative z-[2] w-full pb-28 lg:pb-0">
        {/* Da tela inicial para o Sobre, o site desliza para a direita */}
        <HorizontalHandoff
          firstId="hero"
          secondId="sobre"
          firstClassName=""
          first={<HeroDashboard onNavigate={handleNavClick} />}
          second={
        <Window
          id="sobre"
          path="~/sobre.md"
          status="perfil"
          title="Desenvolvimento de sistemas aliado a uma base sólida em infraestrutura."
        >
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start w-full">
            <div className="lg:col-span-7 w-full min-w-0">
              <Reveal>
                <div className="text-zinc-300 text-sm sm:text-base md:text-lg leading-relaxed mb-5 font-normal text-pretty max-w-[64ch]">
                  {hasCustomAbout ? (
                    <div className="prose prose-invert max-w-none prose-p:text-zinc-300 prose-p:font-normal w-full overflow-hidden">
                      <Markdown>{content?.about_text}</Markdown>
                    </div>
                  ) : (
                    <p>
                      Sou <strong className="text-[#ffffff] font-semibold">Mateus Procópio Rodrigues da Silva</strong>, estudante de Análise e Desenvolvimento de Sistemas com atuação focada em desenvolvimento web full-stack e conhecimentos fundamentais em infraestrutura de TI e redes.
                    </p>
                  )}
                </div>
              </Reveal>

              {!hasCustomAbout && (
                <Reveal delay={0.1}>
                  <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-8 font-normal text-pretty max-w-[64ch]">
                    No desenvolvimento, construo aplicações web sob medida com React, TypeScript, Node.js e PostgreSQL. Na área de infraestrutura e redes (Linux, MikroTik, Proxmox e Zabbix), conto com uma base prática em constante evolução — e total disposição para estudar demandas específicas e construir parcerias sólidas.
                  </p>
                </Reveal>
              )}

              <div className="grid sm:grid-cols-2 gap-4 w-full">
                <Reveal delay={0.1} className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.02] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5cf6ff] mb-2">módulo principal</p>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#ffffff] mb-2">
                    Análise e Desenvolvimento de Sistemas
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty mb-4">
                    Sites institucionais de alta conversão, plataformas web, sistemas de gestão interna e automações integradas via API.
                  </p>
                  <p className="font-mono text-[11px] sm:text-xs text-[#5cf6ff] leading-relaxed">
                    React.js &middot; TypeScript &middot; Node.js &middot; Tailwind CSS &middot; Supabase &amp; PostgreSQL &middot; REST APIs &middot; Telegram Bot API &middot; Git
                  </p>
                </Reveal>

                <Reveal delay={0.2} className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.02] p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 mb-2">módulo de apoio</p>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#ffffff] mb-2">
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

            {/* Foto limpa, sem nada por cima */}
            <div className="lg:col-span-5 relative w-full min-w-0">
              <PortraitReveal src={content?.profile_image} />
            </div>
          </div>
        </Window>
          }
        />

        {/* Fluxo de tecnologias */}
        <div className="relative border-y border-white/[0.07] bg-[#060b13]/60 py-6 sm:py-8">
          <p className="sr-only">Tecnologias com que trabalho</p>
          <Marquee items={TECH_STACK} />
        </div>

        {/* Trajetória */}
        {experienceItems.length > 0 && (
          <Window
            id="experiencia"
            path="~/trajetoria.log"
            status="registro"
            title="Trajetória & Onde Atuei"
            description="Experiência prática em desenvolvimento de sistemas web, modernização de interfaces e infraestrutura de TI."
          >
            <ExperienceTimeline items={experienceItems} />
          </Window>
        )}

        {/* Formação */}
        <Window
          id="formacao"
          path="~/formacao.db"
          status="consulta"
          title="Formação & Capacitações"
          description="Graduação em Análise e Desenvolvimento de Sistemas acompanhada de estudos práticos em redes, virtualização e monitoramento."
        >
          <div className="border-t border-white/10 w-full">
            {educationItems.map((item, index) => {
              const isPrimaryDegree = index === 0;
              return (
                <Reveal
                  key={item.id || index}
                  delay={index * 0.06}
                  y={16}
                  className="group relative border-b border-white/10"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 bottom-0 w-[2px] origin-top scale-y-0 bg-[#00f0ff] transition-transform duration-500 ease-out group-hover:scale-y-100"
                  />
                  <div className="py-5 sm:py-7 pl-0 group-hover:pl-4 md:group-hover:pl-6 grid md:grid-cols-12 gap-2 md:gap-8 items-baseline transition-[padding] duration-500 ease-out">
                    <div className="md:col-span-4 flex flex-col gap-1">
                      <span className={`font-sans text-sm sm:text-base font-semibold ${isPrimaryDegree ? "text-[#5cf6ff]" : "text-zinc-200"}`}>
                        {item.school}
                      </span>
                      <span className="font-mono text-xs text-zinc-500">{item.status}</span>
                    </div>
                    <div className="md:col-span-4">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#ffffff] leading-snug text-balance transition-colors duration-300 group-hover:text-[#5cf6ff]">
                        {item.course}
                      </h3>
                    </div>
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
        </Window>

        {/* Projetos (só a barra da janela fica emoldurada, para os cards empilhados grudarem na rolagem) */}
        <Window
          id="projetos"
          path="~/projetos"
          status="em produção"
          title="Projetos em Destaque"
          description="Role para explorar cada sistema empilhado ou clique nas abas superiores para alternar entre os projetos."
          flush
          wide
        >
          <ProjectCarousel />
        </Window>

        {/* Clientes */}
        <Window
          id="clientes"
          path="~/clientes.map"
          status={clients.length > 0 ? `${clients.length} conectado${clients.length > 1 ? "s" : ""}` : "aguardando"}
          title="Quem confia no meu trabalho"
          description={clients.length > 0
            ? "Empresas e parceiros que já contaram com meus sistemas e soluções. Cada novo cliente vira mais um ponto neste caminho."
            : "Este caminho cresce a cada parceria. O próximo ponto pode ser o seu projeto."}
        >
          <ClientsPath clients={clients} />
        </Window>

        {/* Contato */}
        <Window
          id="contato"
          path="~/contato.sh"
          status="pronto"
          title="Vamos conversar sobre o seu próximo projeto?"
          description="Disponível para desenvolvimento de sistemas web sob medida, aprendizado conjunto em demandas de infraestrutura e parcerias técnicas."
        >
          <div className="flex flex-col gap-3 sm:gap-4 font-mono text-xs sm:text-sm max-w-3xl">
            <Reveal>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Entrar em contato via WhatsApp com Mateus Procópio"
                className="group flex min-h-14 items-center justify-between gap-4 rounded-xl border border-[#00f0ff]/45 bg-[#00f0ff]/10 px-4 sm:px-5 py-3.5 text-[#ffffff] transition-[border-color,background-color,transform] duration-200 hover:border-[#5cf6ff] hover:bg-[#00f0ff]/20 active:scale-[0.99]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className="text-code">$</span>
                  <span className="truncate">./contato <span className="text-[#5cf6ff]">--whatsapp</span></span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-2 font-sans font-semibold">
                  <span className="live-dot h-2 w-2 rounded-full bg-[#5cf6ff]" aria-hidden="true" />
                  Chamar no WhatsApp
                  <ArrowUpRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </Reveal>

            <Reveal delay={0.08}>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(emailAddress);
                  setCopiedEmail(true);
                  setTimeout(() => setCopiedEmail(false), 2500);
                }}
                aria-live="polite"
                title="Copiar e-mail"
                aria-label="Copiar endereço de e-mail de Mateus Procópio"
                className="group flex w-full min-h-14 items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 sm:px-5 py-3.5 text-left text-zinc-300 transition-[border-color,background-color] duration-200 hover:border-[#00f0ff]/50 hover:bg-white/[0.04] cursor-pointer"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className="text-code">$</span>
                  <span className="truncate">./contato <span className="text-[#5cf6ff]">--email</span></span>
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  {copiedEmail ? (
                    <motion.span
                      key="copied"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="inline-flex shrink-0 items-center gap-2 text-[#5cf6ff]"
                    >
                      <Check size={15} aria-hidden="true" />
                      E-mail copiado
                    </motion.span>
                  ) : (
                    <motion.span
                      key="email"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="inline-flex min-w-0 items-center gap-2"
                    >
                      <span className="truncate break-all">{emailAddress}</span>
                      <Copy size={13} aria-hidden="true" className="shrink-0 text-zinc-500 group-hover:text-[#5cf6ff]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </Reveal>

            <Reveal delay={0.16}>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Perfil do LinkedIn"
                className="group flex min-h-14 items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 sm:px-5 py-3.5 text-zinc-300 transition-[border-color,background-color] duration-200 hover:border-[#00f0ff]/50 hover:bg-white/[0.04]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className="text-code">$</span>
                  <span className="truncate">./contato <span className="text-[#5cf6ff]">--linkedin</span></span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-2">
                  <Linkedin size={15} aria-hidden="true" className="text-[#00f0ff]" />
                  LinkedIn
                  <ArrowUpRight size={13} aria-hidden="true" className="text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </Reveal>

            <Reveal delay={0.24}>
              <p className="pt-2 text-zinc-500">
                <span aria-hidden="true" className="text-code">$ </span>
                <span>aguardando sua mensagem</span>
                <span aria-hidden="true" className="terminal-caret" />
              </p>
            </Reveal>
          </div>
        </Window>
      </main>

      {/* Rodapé em forma de barra de status */}
      <footer className="relative z-[2] border-t border-white/[0.07] bg-[#060b13]/70 py-8 sm:py-10 pb-28 lg:pb-10">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center gap-6 px-4 sm:px-6 lg:px-8 md:flex-row md:justify-between">
          <a
            href="#hero"
            onClick={(e) => handleNavClick(e, "hero")}
            className="flex items-center justify-center md:justify-start group cursor-pointer"
            aria-label="Mateus Procópio - Início"
          >
            <span className="flex items-center gap-3">
              <MonogramTag className="text-3xl sm:text-4xl" />
              <span className="flex flex-col text-left leading-tight">
                <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#ffffff] transition-colors group-hover:text-[#5cf6ff]">Mateus Procópio</span>
                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500">Tecnologia que Conecta</span>
              </span>
            </span>
          </a>
          <NetworkStatus />
          <p className="text-zinc-500 text-xs font-mono tracking-wide px-2 break-words text-center">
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
              className="cursor-pointer opacity-15 hover:opacity-100 focus:opacity-100 transition-opacity text-[#00f0ff]"
              title="Acesso Admin"
              aria-label="Acesso ao Painel Administrativo"
            >.</span>
          </p>
          <div className="flex gap-2">
            <a href={`mailto:${emailAddress}`} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-500 hover:text-[#ffffff] hover:bg-white/[0.05] transition-colors" aria-label="Enviar e-mail"><Mail size={18} aria-hidden="true" /></a>
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-500 hover:text-[#ffffff] hover:bg-white/[0.05] transition-colors" aria-label="Perfil no LinkedIn"><Linkedin size={18} aria-hidden="true" /></a>
          </div>
        </div>
      </footer>

      {/* Voltar ao topo (no celular o dock já tem "Início") */}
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
            className="hidden lg:inline-flex fixed right-8 bottom-8 z-40 p-3 rounded-full bg-[#0c1018]/90 hover:bg-[#131926] border border-white/15 hover:border-[#00f0ff]/60 text-[#ffffff] shadow-[0_8px_25px_rgba(0,0,0,0.6)] backdrop-blur-md transition-colors group cursor-pointer"
          >
            <ArrowRight size={17} aria-hidden="true" className="-rotate-90 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}

/* ==========================================================================
   Seções auxiliares
   ========================================================================== */

/**
 * Início em tela cheia como um painel de controle: a janela de terminal com o título
 * digitado, o monograma MP num módulo de topologia (computador) e módulos de status.
 */
function HeroDashboard({
  onNavigate,
}: {
  onNavigate: (e: React.MouseEvent, id: string) => void;
}) {
  const reduce = useReducedMotion();

  return (
    <section
      id="hero"
      aria-label="Apresentação principal"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#060b13] text-[#ffffff] pt-20 sm:pt-24 pb-6 sm:pb-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,rgba(0,240,255,0.10)_0%,rgba(99,102,241,0.05)_35%,rgba(6,11,19,0)_70%)]"
      />
      <NetworkBackground className="z-[1] opacity-100 md:opacity-50 lg:opacity-40" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1400px] grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 px-3 sm:px-6 lg:px-8 lg:min-h-[calc(100dvh-8rem)] lg:grid-rows-[1fr_auto]">
        {/* Terminal principal */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: EASE_OUT }}
          className="glass glass-hover group relative col-span-2 lg:col-span-7 flex flex-col rounded-2xl sm:rounded-3xl"
        >
          <HudCorners />
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 sm:px-6 py-3 font-mono text-[11px] sm:text-xs text-zinc-400">
            <span className="truncate">
              <span className="text-code">mateus@portfolio</span>
              <span className="text-zinc-600">:</span>
              <span className="text-zinc-300">~</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-zinc-500">
              <span aria-hidden="true" className="live-dot h-1.5 w-1.5 rounded-full bg-[#00f0ff]" />
              sessão ativa
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-center px-5 sm:px-8 lg:px-12 py-8 sm:py-12">
            <p className="mb-4 sm:mb-6 font-mono text-xs sm:text-sm text-zinc-400">
              <span className="text-code">~$</span> whoami
              <span className="mt-1.5 block text-zinc-200">Olá, eu sou Mateus Procópio</span>
            </p>

            <h1 className="font-display font-extrabold tracking-tight leading-[0.98] select-none" aria-label="desenvolvedor full-stack & sistemas web">
              <TerminalHeading
                startDelay={0.6}
                lines={[
                  {
                    text: "desenvolvedor full-stack",
                    wrapperClassName: "block pb-[0.06em]",
                    className: "text-[clamp(1.75rem,7.4vw,3.2rem)] sm:text-[clamp(2.2rem,5.6vw,4rem)] lg:text-[clamp(2.4rem,3.6vw,4.2rem)] text-[#ffffff] lowercase",
                  },
                  {
                    text: "& sistemas web",
                    wrapperClassName: "block pb-[0.06em] mt-1 sm:mt-2",
                    className: "hollow-sheen text-[clamp(1.95rem,8.2vw,3.5rem)] sm:text-[clamp(2.4rem,6.2vw,4.4rem)] lg:text-[clamp(2.6rem,4vw,4.7rem)] text-transparent lowercase [-webkit-text-stroke:1.25px_rgba(255,255,255,0.82)] sm:[-webkit-text-stroke:1.75px_rgba(255,255,255,0.85)] md:[-webkit-text-stroke:2px_rgba(255,255,255,0.88)]",
                  },
                ]}
              />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2, ease: EASE_OUT }}
              className="mt-4 sm:mt-6 max-w-xl text-sm sm:text-base md:text-lg font-normal text-zinc-400 leading-relaxed text-pretty"
            >
              Sistemas web, infraestrutura e experiências digitais.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.35, ease: EASE_OUT }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3"
            >
              <Magnetic>
                <a
                  href="#projetos"
                  onClick={(e) => onNavigate(e, "projetos")}
                  className="group relative inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#ffffff] px-7 sm:px-9 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold tracking-wide text-[#060b13] shadow-[0_10px_40px_-8px_rgba(0,240,255,0.55)] transition-[background-color,transform] duration-200 hover:bg-[#5cf6ff] active:scale-[0.98]"
                >
                  <span>Veja meus trabalhos</span>
                  <ArrowRight size={16} aria-hidden="true" className="rotate-90 transition-transform duration-300 group-hover:translate-y-0.5" />
                </a>
              </Magnetic>
              <a
                href="#contato"
                onClick={(e) => onNavigate(e, "contato")}
                className="inline-flex w-full sm:w-auto min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-3.5 font-mono text-xs sm:text-sm text-zinc-200 transition-[border-color,background-color] duration-200 hover:border-[#00f0ff]/60 hover:bg-[#00f0ff]/10"
              >
                <span className="text-code">$</span> ./contato
              </a>
            </motion.div>
          </div>
        </motion.div>

        {/* Módulo de topologia com o monograma MP (computador) */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.25, ease: EASE_OUT }}
          className="glass group relative hidden lg:flex lg:col-span-5 flex-col rounded-3xl"
        >
          <HudCorners />
          <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-3 font-mono text-xs text-zinc-400">
            <span>topologia</span>
            <span className="text-zinc-500">nó MP · online</span>
          </div>
          <div className="flex flex-1 items-center justify-center p-8">
            <Tilt max={8} className="w-full max-w-[440px]">
              <HeroMonogram className="w-full" />
            </Tilt>
          </div>
        </motion.div>

        {/* Módulos de status */}
        <StatModule label="status" delay={0.5} className="col-span-1 lg:col-span-3">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="live-dot h-2 w-2 rounded-full bg-[#5cf6ff]" />
            disponível
          </span>
        </StatModule>
        <StatModule label="base" delay={0.6} className="col-span-1 lg:col-span-3">
          Goioerê, PR
        </StatModule>
        <StatModule label="stack" delay={0.7} className="col-span-1 lg:col-span-3">
          <StackTicker items={["React", "TypeScript", "Node.js", "Supabase", "MikroTik", "Proxmox", "Zabbix"]} />
        </StatModule>
        <StatModule label="rede" delay={0.8} className="col-span-1 lg:col-span-3">
          <NetworkModuleValue />
        </StatModule>
      </div>

      <p className="relative z-10 mx-auto mt-4 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 font-mono text-[11px] sm:text-xs tracking-wider text-zinc-500">
        <span className="font-medium text-zinc-300">Tecnologia que Conecta</span>
        <span className="mx-2 text-[#00f0ff]" aria-hidden="true">&bull;</span>
        <span>Goioerê, PR</span>
      </p>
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
        <div className="absolute inset-0 bg-gradient-to-t from-[#060b13]/55 via-transparent to-transparent pointer-events-none" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const reduce = useReducedMotion();
  // A trajetória fica dentro da passagem lateral (tela presa e deslocada), então as
  // animações usam "entrou na tela" em vez de medir a posição na página.
  return (
    <div className="relative w-full pl-6 sm:pl-10">
      {/* Trilho da linha do tempo + preenchimento que desce quando a trajetória aparece */}
      <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-px bg-white/10" />
      <motion.span
        aria-hidden="true"
        initial={{ scaleY: reduce ? 1 : 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1.8, ease: EASE_OUT }}
        className="absolute left-0 top-2 bottom-2 w-px origin-top bg-gradient-to-b from-[#5cf6ff] via-[#00f0ff] to-[#6366f1]"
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
 * Um item da trajetória que aparece quando entra na tela: o nó acende, a empresa entra
 * pela esquerda e o cargo/descrição logo em seguida. Ao sair da tela, o item recua.
 */
function TimelineItem({ item }: { item: ExperienceItem }) {
  const reduce = useReducedMotion();
  const show = (delay: number, from: { x?: number; y?: number; scale?: number }) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, ...from },
    whileInView: { opacity: 1, x: 0, y: 0, scale: 1 },
    viewport: { amount: 0.35 },
    transition: { duration: 0.7, delay: reduce ? 0 : delay, ease: EASE_OUT },
  });

  const isCurrent = (item.period || "").toLowerCase().includes("atual") || (item.period || "").toLowerCase().includes("presente");

  return (
    <div className="relative py-3 sm:py-4">
      {/* Nó da linha do tempo */}
      <motion.span
        aria-hidden="true"
        {...show(0, { scale: 0.2 })}
        className={`absolute -left-6 sm:-left-10 top-[2.6rem] sm:top-[3.15rem] -ml-1.5 h-3 w-3 rounded-full border-2 ${
          isCurrent ? "border-[#5cf6ff] bg-[#00f0ff] live-dot" : "border-zinc-500 bg-[#060b13]"
        }`}
      />
      <div className="relative rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6 grid md:grid-cols-12 gap-4 md:gap-8 items-start transition-[border-color,background-color] duration-300 hover:border-[#00f0ff]/40 hover:bg-white/[0.035]">
        {/* Left Column: Company & Period */}
        <motion.div {...show(0.1, { x: -48 })} className="md:col-span-4 flex flex-col gap-1.5">
          <span className="font-sans text-base sm:text-lg font-bold text-[#ffffff]">
            {item.company}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-0.5 rounded-full border ${
              isCurrent 
                ? "text-[#5cf6ff] border-[#00f0ff]/40 bg-[#00f0ff]/10" 
                : "text-zinc-400 border-white/10 bg-white/[0.02]"
            }`}>
              {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-[#00f0ff] animate-pulse" aria-hidden="true" />}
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
        <motion.div {...show(0.22, { y: 32 })} className="md:col-span-8 flex flex-col gap-3 min-w-0">
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#5cf6ff]">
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
                  className="font-mono text-[11px] sm:text-xs text-zinc-300 bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-md transition-colors duration-200 hover:border-[#00f0ff]/50 hover:text-[#ffffff]"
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
