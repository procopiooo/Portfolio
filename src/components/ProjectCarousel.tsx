import { useState, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Tilt } from './motion';
import { 
  ExternalLink, 
  X, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  Lock, 
  ArrowUpRight, 
  Eye, 
  Images
} from 'lucide-react';
import Markdown from 'react-markdown';
import { supabase } from '../lib/supabase';
import { HudCorners } from './futuristic';

export interface Project {
  id?: string;
  title: string;
  description: string;
  image: string;
  images?: string[];
  technologies: string[];
  category: string;
  link: string;
}

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "d67919da-a0e6-47a1-9954-6b35fca27dee",
    title: "UniqueBase (Em Produção)",
    description: "O projeto de modernização da Uniquebase Software House teve como foco traduzir mais de 20 anos de solidez em uma experiência digital premium e de alta performance. O desafio foi reestruturar a interface institucional para torná-la moderna, minimalista e focada na experiência do usuário (UX).\n\nCom uma paleta de cores projetada para transmitir segurança tecnológica e um layout totalmente responsivo, a nova arquitetura destaca o ecossistema de produtos da empresa de forma clara e objetiva. O resultado é uma plataforma otimizada para conversão, facilitando o acesso do cliente final às soluções de gestão.",
    image: "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1788701807221_PjUniquebase.png",
    images: [
      "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1788701807221_PjUniquebase.png"
    ],
    category: "Site empresarial",
    technologies: ["HTML", "JavaScript", "CSS", "Powered by AI"],
    link: "https://uniquebasetest.vercel.app/"
  },
  {
    id: "f5d28ec6-9c0b-446e-b2b1-e9695a9a8bb8",
    title: "Sistema de Gestão Interna",
    description: "Aplicação web full-stack desenvolvida para centralizar e otimizar a operação técnica de campo. O sistema soluciona gargalos comuns de logística e infraestrutura, unindo o controle de ativos críticos, frota, estoque auditável e roteamento rural em uma única plataforma web inteligente com integração nativa ao Telegram e Dashboard em tempo real.\n\n• **Gestão de Infraestrutura e Torres:** Registro histórico de manutenções e suporte rápido.\n• **Controle de Frota:** Gestão de manutenções preventivas, corretivas e custos.\n• **Estoque com Rastreabilidade Total:** Controle rigoroso de retiradas vinculado ao colaborador.\n• **Roteamento Rural & Bot Telegram:** Mapeamento geolocalizado e comandos rápidos via chat.",
    image: "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1788996917282_HomeNet1.PNG",
    images: [
      "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1788996917282_HomeNet1.PNG",
      "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1788996922678_HomeNet2.PNG"
    ],
    category: "Sistema para Gestão interna",
    technologies: ["React.js", "Tailwind CSS", "API do Telegram", "Node.js", "TypeScript", "SupaBase"],
    link: ""
  },
  {
    id: "61bf0ff1-4b78-4795-9db3-eba59d0a93db",
    title: "Sistema para Orçamento",
    description: "Desenvolvimento de uma aplicação web moderna e parte gráfica determinística e local-first para emissão e compartilhamento de orçamentos profissionais da oficina Prezzoto Martelinho de Ouro & Funilaria.\n\n• **Partilha Direta do Arquivo PDF:** Geração ágil de orçamentos com cabeçalho oficial da marca.\n• **Identidade Visual Oficial:** Cores e tipografia alinhadas à autoridade da oficina.\n• **Produtividade Diária:** Elimina o uso propenso a erros de assistentes genéricos, garantindo precisão e agilidade comercial.",
    image: "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1790169845712_1.PNG",
    images: [
      "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1790169845712_1.PNG",
      "https://ovjeckzorktnkwspmwoa.supabase.co/storage/v1/object/public/portfolio/projects/1790169849986_2.PNG"
    ],
    category: "Sistema Web",
    technologies: ["HTML5", "Tailwind CSS", "Vanilla JavaScript", "Web Share API", "CSS3 Customizado", "Git", "Canva"],
    link: "https://orcamento-seven-smoky.vercel.app/"
  }
];

interface ThemeConfig {
  topRule: string;
  headerBg: string;
  cardBg: string;
  tagColor: string;
  dotColor: string;
}

function getProjectTheme(_project: Project, index: number): ThemeConfig {
  const isTealAccent = index % 2 === 0;
  if (isTealAccent) {
    return {
      topRule: 'border-t-[#12cdb7]',
      headerBg: 'bg-[#0e141f]',
      cardBg: 'bg-[#0b0f18]',
      tagColor: 'text-[#4ef0dc]',
      dotColor: 'bg-[#12cdb7]',
    };
  }
  return {
    topRule: 'border-t-zinc-400',
    headerBg: 'bg-[#10141d]',
    cardBg: 'bg-[#0c1017]',
    tagColor: 'text-zinc-300',
    dotColor: 'bg-zinc-300',
  };
}

interface ProjectCardProps {
  project: Project;
  index: number;
  total: number;
  onOpenDetails: (project: Project, imageIdx?: number) => void;
}

function ProjectCard({ project, index, total, onOpenDetails }: ProjectCardProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const theme = getProjectTheme(project, index);
  const cardRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Luz que acompanha o cursor dentro do card
  const handleSpotlight = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const images = (project.images && project.images.length > 0)
    ? project.images
    : [project.image || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop"];

  const currentDisplayImage = images[activeImageIdx] || images[0];

  // Sticky offset using CSS variables for clean responsive support:
  // O topo da pilha fica logo abaixo da barra de status fixa do layout de painel:
  // Mobile: base 4.25rem, step 1.35rem
  // Desktop: base 5rem, step 1.75rem
  const topStickyOffset = `calc(var(--stack-top, 0.75rem) + ${index} * var(--stack-step, 1.35rem))`;

  const formattedIndex = String(index + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  // Display domain or internal identifier for the preview header bar
  const displayUrl = project.link 
    ? project.link.replace(/^https?:\/\//, '').replace(/\/$/, '') 
    : `${(project.title || 'sistema').toLowerCase().replace(/\s+/g, '-')}.interno`;

  // Clicking the card header tab brings this card into full view by scrolling to it
  const handleScrollToCard = () => {
    if (cardRef.current) {
      const isMobile = window.innerWidth < 768;
      const yOffset = isMobile ? -72 : -88;
      const element = cardRef.current;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={cardRef}
      style={{
        top: topStickyOffset,
        zIndex: 10 + index,
      }}
      className="sticky w-full mb-36 sm:mb-52 md:mb-72 last:mb-12"
    >
      <motion.div 
        initial={{ opacity: 0, y: reduce ? 0 : 60, scale: reduce ? 1 : 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        onPointerMove={handleSpotlight}
        className={`spotlight-card group relative w-full rounded-2xl sm:rounded-3xl ${theme.cardBg} border border-white/10 hover:border-[#12cdb7]/45 ${theme.topRule} border-t-2 overflow-hidden transition-[border-color,box-shadow] duration-300 shadow-[0_-24px_48px_rgba(0,0,0,0.92),0_24px_60px_-12px_rgba(0,0,0,0.95)] hover:shadow-[0_-24px_48px_rgba(0,0,0,0.92),0_24px_60px_-12px_rgba(0,0,0,0.95),0_0_40px_-10px_rgba(18,205,183,0.45)]`}
      >
        <HudCorners />
        {/* 
          CARD HEADER TAB (Visible top strip when cards stack on scroll)
        */}
        <div 
          onClick={handleScrollToCard}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleScrollToCard();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={`Destacar projeto ${project.title}`}
          title="Clique para destacar este projeto"
          className={`h-14 sm:h-16 flex items-center justify-between gap-3 px-5 sm:px-8 lg:px-12 xl:px-14 ${theme.headerBg} border-b border-white/10 relative z-20 cursor-pointer select-none transition-colors hover:bg-[#141b28]`}
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <span className={`h-2 w-2 rounded-full ${theme.dotColor} shrink-0`} aria-hidden="true" />

            {/* Project Title */}
            <span className="font-display font-bold text-sm sm:text-base lg:text-lg text-[#f4f7f6] truncate group-hover:text-[#4ef0dc] transition-colors">
              {project.title}
            </span>

            {/* Category */}
            <span className={`hidden md:inline-block font-mono text-xs ${theme.tagColor} shrink-0`}>
              &middot; {project.category}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {images.length > 1 && (
              <span className="inline-flex items-center gap-1.5 text-zinc-400 text-[11px] font-mono tabular-nums">
                <Images size={12} aria-hidden="true" className={theme.tagColor} />
                <span>{images.length} telas</span>
              </span>
            )}
            {project.link ? (
              <span className="inline-flex items-center gap-1.5 text-[#4ef0dc] text-[11px] font-mono">
                <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#12cdb7]" />
                <span className="hidden sm:inline">Online</span>
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center text-zinc-500 text-[11px] font-mono">
                Uso interno
              </span>
            )}
            <span className="text-zinc-500 font-mono tabular-nums text-xs hidden lg:inline">
              {formattedIndex}/{formattedTotal}
            </span>
          </div>
        </div>

        {/* Card Main Grid: Left Details & Right Interactive Showcase */}
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 xl:gap-16 p-5 sm:p-8 lg:p-12 xl:p-14 relative z-10 items-center">
          
          {/* Left Column: Title, Description, Tech Stack & Action Buttons */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full order-2 lg:order-1 min-w-0">
            <div>
              <div className="mb-2 lg:hidden">
                <span className={`font-mono text-xs ${theme.tagColor}`}>
                  {project.category}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-[#f4f7f6] tracking-tight mb-4 text-balance">
                <button
                  type="button"
                  onClick={() => onOpenDetails(project, activeImageIdx)}
                  className="text-left hover:text-[#4ef0dc] transition-colors cursor-pointer"
                >
                  {project.title}
                </button>
              </h3>

              {/* Description preview */}
              <div className="text-zinc-300 text-xs sm:text-sm lg:text-base font-normal leading-relaxed mb-6 line-clamp-3 sm:line-clamp-4 prose prose-invert prose-p:my-1 max-w-none text-pretty">
                <Markdown>{project.description}</Markdown>
              </div>

              {/* Technologies List */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6 sm:mb-8">
                {project.technologies.map((tech, idx) => (
                  <span 
                    key={idx}
                    className="text-[11px] sm:text-xs font-mono text-zinc-300 bg-white/[0.03] border border-white/10 px-2.5 sm:px-3 py-1 rounded-md transition-colors duration-200 hover:border-[#12cdb7]/50 hover:text-[#f4f7f6]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
              {project.link ? (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/cta inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold bg-[#f4f7f6] text-[#080b11] hover:bg-[#4ef0dc] transition-colors"
                >
                  <span>Acessar Projeto</span>
                  <ArrowUpRight size={16} aria-hidden="true" className="transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenDetails(project, activeImageIdx)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold bg-[#f4f7f6] text-[#080b11] hover:bg-[#4ef0dc] transition-colors cursor-pointer"
                >
                  <span>Inspecionar Arquitetura</span>
                  <Eye size={16} aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenDetails(project, activeImageIdx)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-medium text-zinc-300 hover:text-[#f4f7f6] bg-white/[0.03] hover:bg-white/[0.07] border border-white/12 hover:border-white/25 transition-colors text-center cursor-pointer"
              >
                <span>Especificações &amp; Telas</span>
                <Maximize2 size={14} aria-hidden="true" className="text-zinc-400" />
              </button>
            </div>
          </div>

          {/* Right Column: Clean Minimalist Frame with Interactive Preview */}
          <div className="lg:col-span-7 order-1 lg:order-2 min-w-0">
            <Tilt max={5}>
            <div className="relative rounded-xl sm:rounded-2xl bg-[#070a10] border border-white/10 shadow-2xl overflow-hidden group/window transition-colors duration-300 group-hover:border-white/20">
              
              {/* Minimalist Frame Top Bar */}
              <div className="flex items-center justify-between px-3.5 sm:px-4 py-2 bg-[#090d14] border-b border-white/[0.07] select-none">
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 min-w-0">
                  <Lock size={10} aria-hidden="true" className="text-[#12cdb7] shrink-0" />
                  <span className="truncate">{displayUrl}</span>
                </div>

                {/* Zoom button */}
                <button
                  type="button"
                  onClick={() => onOpenDetails(project, activeImageIdx)}
                  title="Expandir imagem"
                  aria-label={`Expandir imagem do projeto ${project.title}`}
                  className="p-1 rounded text-zinc-400 hover:text-[#f4f7f6] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Maximize2 size={13} aria-hidden="true" />
                </button>
              </div>

              {/* Main Screenshot Container */}
              <div 
                onClick={() => onOpenDetails(project, activeImageIdx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenDetails(project, activeImageIdx);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Ampliar captura de tela de ${project.title}`}
                className="relative aspect-[16/10] bg-[#080b11] overflow-hidden cursor-pointer group/image"
              >
                <img 
                  src={currentDisplayImage} 
                  alt={project.title}
                  width={1280}
                  height={800}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover/image:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />

                {/* Hover overlay hint */}
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover/image:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                  <div className="px-3.5 py-1.5 rounded-full bg-[#080b11]/85 backdrop-blur-md border border-white/20 text-[#f4f7f6] font-mono text-xs flex items-center gap-2">
                    <Maximize2 size={12} aria-hidden="true" />
                    <span>Ampliar visualização</span>
                  </div>
                </div>

                {/* If multiple images: previous and next controls directly on card */}
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#080b11]/75 hover:bg-[#f4f7f6] hover:text-[#080b11] text-[#f4f7f6] flex items-center justify-center backdrop-blur-md transition-colors border border-white/15 z-20 cursor-pointer"
                      title="Imagem anterior"
                      aria-label="Imagem anterior"
                    >
                      <ChevronLeft size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImageIdx((prev) => (prev + 1) % images.length);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#080b11]/75 hover:bg-[#f4f7f6] hover:text-[#080b11] text-[#f4f7f6] flex items-center justify-center backdrop-blur-md transition-colors border border-white/15 z-20 cursor-pointer"
                      title="Próxima imagem"
                      aria-label="Próxima imagem"
                    >
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>

                    {/* Image indicator dots */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 bg-[#080b11]/75 backdrop-blur-md rounded-full border border-white/15 z-20">
                      {images.map((_, idx) => (
                        <button
                          type="button"
                          key={idx}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveImageIdx(idx);
                          }}
                          aria-label={`Ver imagem ${idx + 1} de ${images.length}`}
                          className={`h-1.5 rounded-full transition-[width,background-color] cursor-pointer ${
                            idx === activeImageIdx ? 'w-4 bg-[#4ef0dc]' : 'w-1.5 bg-white/40 hover:bg-white/70'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            </Tilt>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function normalizeProjectText(project: Project): Project {
  let description = project.description || "";
  description = description
    .replace(/parte grafica do pdf como cabeçalho e logo feito no canva/gi, "parte gráfica do PDF (cabeçalho e logo feitos no Canva)")
    .replace(/\nPartilha Direta do Arquivo PDF\nIntegração de Identidade Visual Oficial/g, "\n\n• **Partilha Direta do Arquivo PDF**\n• **Integração de Identidade Visual Oficial**");

  const technologies = Array.isArray(project.technologies)
    ? project.technologies.map((tech) => (tech === "SupaBase" ? "Supabase" : tech))
    : [];

  return {
    ...project,
    description,
    technologies,
  };
}

export function ProjectCarousel() {
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [modalImageIndex, setModalImageIndex] = useState(0);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
        if (error && error.code !== 'PGRST205') throw error;
        if (data && data.length > 0) {
          setProjects((data as unknown as Project[]).map(normalizeProjectText));
        }
      } catch (error) {
        console.warn("Utilizando projetos padrão configurados:", error);
      }
    }
    
    fetchProjects();
  }, []);

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
      
      if (selectedProject) {
        const imgs = selectedProject.images && selectedProject.images.length > 0
          ? selectedProject.images
          : [selectedProject.image];
        
        if (imgs.length > 1) {
          if (e.key === 'ArrowRight') {
            setModalImageIndex((prev) => (prev + 1) % imgs.length);
          } else if (e.key === 'ArrowLeft') {
            setModalImageIndex((prev) => (prev - 1 + imgs.length) % imgs.length);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  const handleOpenDetails = (project: Project, imageIdx = 0) => {
    setSelectedProject(project);
    setModalImageIndex(imageIdx);
  };

  const modalImages = selectedProject 
    ? (selectedProject.images && selectedProject.images.length > 0 
        ? selectedProject.images 
        : [selectedProject.image || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop"])
    : [];

  return (
    <div className="w-full relative">
      {/* 
        Cards Scroll & Stacking Container:
        Each card is sticky and stacks with an incremental offset,
        showing the top tab of the preceding card behind!
      */}
      <div className="relative flex flex-col w-full pb-16 [--stack-top:4.25rem] [--stack-step:1.35rem] md:[--stack-top:5rem] md:[--stack-step:1.75rem]">
        {projects.map((project, idx) => (
          <ProjectCard
            key={project.id || idx}
            project={project}
            index={idx}
            total={projects.length}
            onOpenDetails={handleOpenDetails}
          />
        ))}
      </div>

      {/* Interactive Modal for Full Case Study & High-Res Gallery */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl"
            onClick={() => setSelectedProject(null)}
          >
            {/* Close Button */}
            <button 
              className="absolute top-4 right-4 sm:top-8 sm:right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-50 backdrop-blur-md"
              onClick={() => setSelectedProject(null)}
              aria-label="Fechar modal"
            >
              <X size={22} />
            </button>

            {/* Modal Dialog Card */}
            <motion.div 
              initial={{ scale: 0.96, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 16, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative w-full max-w-4xl max-h-[92vh] bg-[#0b0f18] rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.92)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Image Carousel Header */}
              <div className="w-full h-[32vh] sm:h-[45vh] relative bg-[#070a10] border-b border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                <AnimatePresence mode="wait">
                  <motion.img 
                    key={modalImageIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    src={modalImages[modalImageIndex]} 
                    alt={`${selectedProject.title} - Imagem ${modalImageIndex + 1}`}
                    className="w-full h-full object-contain bg-black/50"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                </AnimatePresence>

                {modalImages.length > 1 && (
                  <>
                    <button 
                      type="button"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setModalImageIndex((prev) => (prev - 1 + modalImages.length) % modalImages.length); 
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#080b11]/80 hover:bg-[#f4f7f6] hover:text-[#080b11] text-[#f4f7f6] rounded-full transition-colors backdrop-blur-md border border-white/15 cursor-pointer"
                      aria-label="Imagem anterior"
                    >
                      <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <button 
                      type="button"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setModalImageIndex((prev) => (prev + 1) % modalImages.length); 
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#080b11]/80 hover:bg-[#f4f7f6] hover:text-[#080b11] text-[#f4f7f6] rounded-full transition-colors backdrop-blur-md border border-white/15 cursor-pointer"
                      aria-label="Próxima imagem"
                    >
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>

                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 bg-[#080b11]/80 backdrop-blur-md rounded-full border border-white/15 z-20">
                      {modalImages.map((_, idx) => (
                        <button 
                          type="button"
                          key={idx} 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            setModalImageIndex(idx); 
                          }}
                          aria-label={`Ver imagem ${idx + 1} de ${modalImages.length}`}
                          className={`h-2 rounded-full transition-[width,background-color] cursor-pointer ${
                            idx === modalImageIndex ? 'bg-[#4ef0dc] w-5' : 'bg-white/30 hover:bg-white/60 w-2'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Modal Body: Description & Details */}
              <div className="w-full p-6 sm:p-10 flex flex-col overflow-y-auto">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="font-mono text-xs text-[#4ef0dc]">
                    {selectedProject.category}
                  </span>
                  {selectedProject.link && (
                    <span className="text-[#4ef0dc] font-mono text-xs flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#12cdb7]" />
                      Online
                    </span>
                  )}
                </div>

                <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#f4f7f6] mb-6 leading-tight text-balance">
                  {selectedProject.title}
                </h3>

                <div className="prose prose-invert max-w-none text-zinc-300 text-sm sm:text-base font-normal leading-relaxed mb-8 flex-1 text-pretty">
                  <Markdown>{selectedProject.description}</Markdown>
                </div>

                <div className="mt-auto pt-6 border-t border-white/10">
                  <span className="text-xs font-mono text-zinc-400 block mb-3">
                    Tecnologias utilizadas
                  </span>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {selectedProject.technologies.map((tech, i) => (
                      <span key={i} className="text-xs font-mono text-zinc-300 bg-white/[0.03] px-3 py-1 rounded-md border border-white/10">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {selectedProject.link && (
                    <a 
                      href={selectedProject.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full py-3.5 sm:py-4 bg-[#f4f7f6] hover:bg-[#4ef0dc] text-[#080b11] font-semibold rounded-full flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Acessar Aplicação Online</span>
                      <ExternalLink size={17} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Named alias export for flexibility
export { ProjectCarousel as ProjectsScrollReveal };
