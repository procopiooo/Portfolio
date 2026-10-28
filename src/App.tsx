import React, { ReactNode, useState, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ProjectCarousel } from "./components/ProjectCarousel";
import { NetworkBackground } from "./components/NetworkBackground";
import Markdown from "react-markdown";
import { supabase } from "./lib/supabase";
import { 
  PortfolioContent, 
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
  <section id={id} className={`py-16 sm:py-20 md:py-28 px-6 sm:px-10 md:px-16 lg:px-24 max-w-7xl mx-auto w-full box-border ${className}`}>
    {children}
  </section>
);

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
          <div className="w-10 h-10 border-3 border-[#2ca596] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="font-mono text-xs text-zinc-400">Carregando Painel Administrativo...</p>
        </div>
      }>
        <AdminPanel onBack={() => navigateTo("home")} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#080b11] text-[#f4f7f6] selection:bg-[#2ca596] selection:text-[#080b11] font-sans antialiased overflow-x-clip w-full">
      <div className="w-full">
        {/* Fixed Top Header: Name on the left and "Meu WhatsApp" button on the right stay visible on scroll */}
        <header className="fixed top-0 left-0 right-0 z-50 px-6 sm:px-10 md:px-16 lg:px-24 py-5 sm:py-7 pointer-events-none">
          <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
            <a
              href="#hero"
              onClick={(e) => handleNavClick(e, "hero")}
              className="pointer-events-auto group inline-block [perspective:600px] font-sans text-sm sm:text-base font-semibold tracking-tight text-[#f4f7f6] hover:text-[#52c4b6] transition-colors drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2ca596]"
            >
              <span className="inline-block origin-center transition-transform duration-300 ease-in-out [transform-style:preserve-3d] group-hover:[transform:rotateX(360deg)]">
                Mateus Procópio
              </span>
            </a>

            <nav
              aria-label="Navegação principal"
              className={`hidden md:flex items-center gap-8 transition-[opacity,transform] duration-300 ${
                scrolled ? "opacity-0 -translate-y-2 pointer-events-none" : "opacity-100 translate-y-0 pointer-events-auto"
              }`}
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => handleNavClick(e, item.id)}
                  className="text-xs lg:text-sm font-medium text-zinc-400 hover:text-[#f4f7f6] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Entrar em contato via WhatsApp"
              className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#080b11]/80 px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium text-[#f4f7f6] backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.55)] transition-[border-color,background-color,color,transform] duration-200 hover:border-[#2ca596]/60 hover:bg-[#2ca596]/[0.08] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2ca596]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#2ca596]" aria-hidden="true" />
              <span>Meu WhatsApp</span>
            </a>
          </div>
        </header>

      {/* Hero Section — Minimalist High-Contrast Reference Layout */}
      <section
        id="hero"
        aria-label="Apresentação principal"
        className="relative min-h-[100dvh] w-full overflow-hidden bg-[#080b11] text-[#f4f7f6] flex flex-col justify-between px-6 sm:px-10 md:px-16 lg:px-24 pt-6 pb-4 sm:pt-8 sm:pb-5 md:pt-8 md:pb-6"
      >
        {/* Subtle ambient lighting grounded in dark slate and restrained brand petrol-teal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(30,41,59,0.38)_0%,rgba(44,165,150,0.09)_38%,rgba(8,11,17,0)_72%)] md:bg-[radial-gradient(circle_at_50%_38%,rgba(30,41,59,0.34)_0%,rgba(44,165,150,0.04)_38%,rgba(8,11,17,0)_72%)]"
        />

        {/* Mobile-only animated network background replacing the Hero portrait on phones */}
        <NetworkBackground mobileOnly />

        {/* Top spacer for fixed header alignment */}
        <div className="h-8 sm:h-10" aria-hidden="true" />

        {/* Center of the Screen: Vertically centered on both mobile and desktop */}
        <div className="relative z-20 my-auto flex flex-col items-center text-center max-w-5xl mx-auto py-4 sm:py-6 md:py-8">
          {/* Subtle top greeting tag */}
          <p className="mb-3.5 sm:mb-5 inline-flex items-center rounded-full border border-white/12 bg-white/[0.02] px-4 py-1.5 text-xs sm:text-sm font-normal text-zinc-300 tracking-wide">
            <span>Olá, eu sou Mateus Procópio</span>
          </p>

          {/* Grandiose 2-line H1: "desenvolvedor full-stack" (solid white) + "& sistemas web" (hollow stroke) */}
          <h1 className="font-display font-extrabold tracking-tight leading-[0.98] select-none text-balance">
            <span className="block text-[clamp(1.85rem,5.4vw,5.25rem)] text-[#f4f7f6] lowercase">
              desenvolvedor full-stack
            </span>
            <span className="block text-[clamp(2rem,6vw,5.75rem)] text-transparent lowercase mt-1.5 sm:mt-2 [-webkit-text-stroke:1.25px_rgba(244,247,246,0.82)] sm:[-webkit-text-stroke:1.75px_rgba(244,247,246,0.85)] md:[-webkit-text-stroke:2px_rgba(244,247,246,0.88)]">
              &amp; sistemas web
            </span>
          </h1>

          {/* Short subtitle */}
          <p className="mt-3.5 sm:mt-6 max-w-xl text-sm sm:text-base md:text-lg font-normal text-zinc-400 leading-relaxed text-pretty">
            Sistemas web, infraestrutura e experiências digitais.
          </p>

          {/* Solid and elegant CTA button */}
          <div className="mt-5 sm:mt-8">
            <a
              href="#projetos"
              onClick={(e) => handleNavClick(e, "projetos")}
              className="inline-flex items-center justify-center rounded-full bg-[#f4f7f6] px-7 sm:px-9 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold tracking-wide text-[#080b11] shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-[background-color,transform] duration-200 hover:bg-[#52c4b6] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2ca596]"
            >
              Veja meus trabalhos
            </a>
          </div>
        </div>

        {/* Bottom-Right Corner: B&W Photo — visible only on desktop/tablet (md+), hidden on mobile */}
        <div
          aria-hidden="true"
          className="hidden md:flex pointer-events-none select-none absolute md:-bottom-10 lg:-bottom-14 xl:-bottom-16 right-0 z-10 md:w-[345px] lg:w-[395px] xl:w-[435px] justify-end md:opacity-90"
        >
          <img
            src={content?.profile_image || "/profile.webp"}
            onError={(e) => {
              if (e.currentTarget.src.endsWith('/profile.webp')) {
                e.currentTarget.src = '/profile.png';
              }
            }}
            alt="Mateus Procópio"
            width={435}
            height={540}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-auto object-cover object-top translate-x-0 grayscale contrast-125 brightness-95 [mask-image:radial-gradient(ellipse_at_56%_45%,black_44%,transparent_77%)] [-webkit-mask-image:radial-gradient(ellipse_at_56%_45%,black_44%,transparent_77%)]"
          />
        </div>

        {/* Hero Footer: Discreet location line */}
        <div className="relative z-20 flex items-center justify-center sm:justify-start w-full max-w-7xl mx-auto pt-3.5 sm:pt-4 border-t border-white/[0.08]">
          <p className="font-mono text-[11px] sm:text-xs tracking-wider text-zinc-400 flex items-center gap-2">
            <span className="font-medium text-zinc-300">Tecnologia que Conecta</span>
            <span className="text-[#2ca596]" aria-hidden="true">&bull;</span>
            <span>Goioerê, PR</span>
          </p>
        </div>
      </section>

      {/* About Section — Architectural Two-Column Layout */}
      <Section id="sobre" className="border-t border-white/[0.07]">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start w-full">
          <div className="lg:col-span-7 w-full min-w-0">
            <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold mb-6 leading-[1.1] tracking-tight text-[#f4f7f6] text-balance">
              Desenvolvimento de sistemas aliado a uma base sólida em infraestrutura.
            </h2>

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

            {!hasCustomAbout && (
              <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-10 font-normal text-pretty max-w-[64ch]">
                No desenvolvimento, construo aplicações web sob medida com React, TypeScript, Node.js e PostgreSQL. Na área de infraestrutura e redes (Linux, MikroTik, Proxmox e Zabbix), conto com uma base prática em constante evolução — e total disposição para estudar demandas específicas e construir parcerias sólidas.
              </p>
            )}

            {/* Architectural Columns: Primary ADS (Brand Petrol-Teal Top Rule) + Secondary Infra (Platinum-Slate Top Rule) */}
            <div className="grid sm:grid-cols-2 gap-8 sm:gap-10 pt-2 w-full">
              <div className="border-t-2 border-[#2ca596] pt-5 min-w-0">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#f4f7f6] mb-2">
                  Análise e Desenvolvimento de Sistemas
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty mb-4">
                  Sites institucionais de alta conversão, plataformas web, sistemas de gestão interna e automações integradas via API.
                </p>
                <p className="font-mono text-[11px] sm:text-xs text-[#52c4b6] leading-relaxed">
                  React.js &middot; TypeScript &middot; Node.js &middot; Tailwind CSS &middot; Supabase &amp; PostgreSQL &middot; REST APIs &middot; Telegram Bot API &middot; Git
                </p>
              </div>

              <div className="border-t-2 border-zinc-600 pt-5 min-w-0">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#f4f7f6] mb-2">
                  Base em Infraestrutura &amp; Redes
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed text-pretty mb-4">
                  Conhecimento fundamental e prático em servidores, virtualização e monitoramento. Se o projeto exigir, aprofundo os estudos necessários para evoluirmos juntos.
                </p>
                <p className="font-mono text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
                  MikroTik RouterOS &middot; Linux (Ubuntu/Debian) &middot; Proxmox VE &middot; Zabbix 7 &middot; Grafana &middot; Docker &middot; pfSense &middot; VLANs
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Unobstructed Portrait Photo */}
          <div className="lg:col-span-5 relative w-full min-w-0 mt-4 lg:mt-0">
            <div className="mx-auto max-w-sm lg:max-w-none">
              <div className="aspect-[4/5] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-[#0c1018] relative flex items-center justify-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                <img 
                  src={content?.profile_image || "/profile.webp"} 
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
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Experience Section — Professional Trajectory & Where I Worked */}
      {experienceItems.length > 0 && (
        <Section id="experiencia" className="border-t border-white/[0.07]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 sm:mb-16">
            <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#f4f7f6] text-balance">
              Trajetória &amp; Onde Atuei
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-md font-normal leading-relaxed text-pretty">
              Experiência prática em desenvolvimento de sistemas web, modernização de interfaces e infraestrutura de TI.
            </p>
          </div>

          <div className="border-t border-white/10 divide-y divide-white/10 w-full">
            {experienceItems.map((item, index) => {
              const isCurrent = (item.period || "").toLowerCase().includes("atual") || (item.period || "").toLowerCase().includes("presente");
              return (
                <div
                  key={item.id || index}
                  className="py-8 sm:py-10 grid md:grid-cols-12 gap-4 md:gap-8 items-start"
                >
                  {/* Left Column: Company & Period */}
                  <div className="md:col-span-4 flex flex-col gap-1.5">
                    <span className="font-sans text-base sm:text-lg font-bold text-[#f4f7f6]">
                      {item.company}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-0.5 rounded-full border ${
                        isCurrent 
                          ? "text-[#52c4b6] border-[#2ca596]/40 bg-[#2ca596]/10" 
                          : "text-zinc-400 border-white/10 bg-white/[0.02]"
                      }`}>
                        {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-[#2ca596] animate-pulse" aria-hidden="true" />}
                        <span>{item.period}</span>
                      </span>
                      {item.location && (
                        <span className="font-mono text-xs text-zinc-500">
                          &bull; {item.location}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Role, Description & Technologies */}
                  <div className="md:col-span-8 flex flex-col gap-3 min-w-0">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#52c4b6]">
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
                            className="font-mono text-[11px] sm:text-xs text-zinc-300 bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-md"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {/* Education & Certifications Section — Editorial Qualification Ledger */}
      <Section id="formacao" className="border-t border-white/[0.07]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 sm:mb-16">
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#f4f7f6] text-balance">
            Formação &amp; Capacitações
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-md font-normal leading-relaxed text-pretty">
            Graduação em Análise e Desenvolvimento de Sistemas acompanhada de estudos práticos em redes, virtualização e monitoramento.
          </p>
        </div>

        <div className="border-t border-white/10 divide-y divide-white/10 w-full">
          {educationItems.map((item, index) => {
            const isPrimaryDegree = index === 0;
            return (
              <div
                key={item.id || index}
                className="py-6 sm:py-8 grid md:grid-cols-12 gap-3 md:gap-8 items-baseline"
              >
                {/* Left Column: Institution & Status */}
                <div className="md:col-span-4 flex flex-col gap-1">
                  <span className={`font-sans text-sm sm:text-base font-semibold ${isPrimaryDegree ? "text-[#52c4b6]" : "text-zinc-200"}`}>
                    {item.school}
                  </span>
                  <span className="font-mono text-xs text-zinc-500">
                    {item.status}
                  </span>
                </div>

                {/* Middle Column: Course Title */}
                <div className="md:col-span-4">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#f4f7f6] leading-snug text-balance">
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
            );
          })}
        </div>
      </Section>

      {/* Projects Section */}
      <section id="projetos" className="py-16 sm:py-20 md:py-28 px-6 sm:px-10 md:px-16 lg:px-24 max-w-7xl mx-auto w-full box-border border-t border-white/[0.07] relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-16">
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#f4f7f6] text-balance">
            Projetos em Destaque
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-md font-normal leading-relaxed text-pretty">
            Role para explorar cada sistema empilhado ou clique nas abas superiores para alternar entre os projetos.
          </p>
        </div>

        <ProjectCarousel />
      </section>

      {/* Contact Section — High-Contrast Architectural Closing */}
      <Section id="contato" className="border-t border-white/[0.07]">
        <div className="rounded-2xl sm:rounded-3xl bg-[#0c1018] border border-white/10 px-6 sm:px-12 md:px-16 py-12 sm:py-16 md:py-20">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6 tracking-tight leading-[1.08] text-[#f4f7f6] text-balance">
              Vamos conversar sobre o seu próximo projeto?
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base max-w-xl mb-8 sm:mb-10 leading-relaxed text-pretty">
              Disponível para desenvolvimento de sistemas web sob medida, aprendizado conjunto em demandas de infraestrutura e parcerias técnicas.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Entrar em contato via WhatsApp com Mateus Procópio"
                className="inline-flex items-center justify-center gap-3 rounded-full bg-[#f4f7f6] px-7 sm:px-9 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold tracking-wide text-[#080b11] transition-[background-color,transform] duration-200 hover:bg-[#52c4b6] active:scale-[0.98]"
              >
                <span className="h-2 w-2 rounded-full bg-[#156d62]" aria-hidden="true" />
                <span>Chamar no WhatsApp</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <a
                href="/curriculo-mateus-procopio.pdf"
                download="Curriculo-Mateus-Procopio.pdf"
                aria-label="Baixar Currículo em formato PDF"
                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-white/15 bg-white/[0.03] px-6 sm:px-7 py-3.5 sm:py-4 text-xs sm:text-sm font-medium text-[#f4f7f6] transition-colors hover:border-[#2ca596]/60 hover:bg-[#2ca596]/[0.08]"
              >
                <Download size={15} aria-hidden="true" className="text-[#52c4b6]" />
                <span>Currículo (PDF)</span>
              </a>
            </div>

            <div className="mt-10 pt-8 border-t border-white/10 flex flex-wrap items-center gap-6 sm:gap-10">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(content?.contacts?.email || "mateus22rodrigues@gmail.com");
                  setCopiedEmail(true);
                  setTimeout(() => setCopiedEmail(false), 2500);
                }}
                aria-live="polite"
                className="inline-flex items-center gap-2 text-zinc-300 hover:text-[#f4f7f6] transition-colors font-mono text-xs sm:text-sm group cursor-pointer"
                title="Copiar e-mail"
                aria-label="Copiar endereço de e-mail de Mateus Procópio"
              >
                {copiedEmail ? (
                  <>
                    <Check size={15} aria-hidden="true" className="text-[#52c4b6] shrink-0" />
                    <span className="text-[#52c4b6] font-medium">E-mail copiado</span>
                  </>
                ) : (
                  <>
                    <Mail size={15} aria-hidden="true" className="text-[#2ca596] shrink-0" />
                    <span>{content?.contacts?.email || "mateus22rodrigues@gmail.com"}</span>
                    <Copy size={13} aria-hidden="true" className="text-zinc-500 group-hover:text-[#52c4b6] transition-colors ml-0.5" />
                  </>
                )}
              </button>

              <a
                href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Perfil do LinkedIn"
                className="inline-flex items-center gap-2 text-zinc-300 hover:text-[#f4f7f6] transition-colors font-mono text-xs sm:text-sm"
              >
                <Linkedin size={15} aria-hidden="true" className="text-[#2ca596] shrink-0" />
                <span>LinkedIn</span>
                <ArrowUpRight size={13} aria-hidden="true" className="text-zinc-500" />
              </a>
            </div>
          </div>
        </div>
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
              className="h-16 sm:h-20 md:h-24 w-auto object-contain select-none transition-opacity duration-200 group-hover:opacity-85" 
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
              className="cursor-pointer opacity-15 hover:opacity-100 focus:opacity-100 transition-opacity text-[#2ca596]"
              title="Acesso Admin"
              aria-label="Acesso ao Painel Administrativo"
            >.</span>
          </p>
          <div className="flex gap-5">
            <a href={`mailto:${content?.contacts?.email || "mateus22rodrigues@gmail.com"}`} className="text-zinc-500 hover:text-[#f4f7f6] transition-colors" aria-label="Enviar e-mail"><Mail size={18} aria-hidden="true" /></a>
            <a href={content?.contacts?.linkedin || "https://www.linkedin.com/in/mateus-procopio-2562a82b3/"} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-[#f4f7f6] transition-colors" aria-label="Perfil no LinkedIn"><Linkedin size={18} aria-hidden="true" /></a>
          </div>
        </div>
      </footer>

      {/* Floating Back to Top Button */}
      <AnimatePresence>
        {scrolled && (
          <motion.button
            type="button"
            key="back-to-top"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Voltar ao topo"
            className="fixed right-5 sm:right-8 bottom-5 sm:bottom-8 z-40 p-3 rounded-full bg-[#0c1018]/90 hover:bg-[#131926] border border-white/15 hover:border-[#2ca596]/60 text-[#f4f7f6] shadow-[0_8px_25px_rgba(0,0,0,0.6)] backdrop-blur-md transition-colors group cursor-pointer"
          >
            <ArrowRight size={17} aria-hidden="true" className="-rotate-90 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
