import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ExternalLink, 
  X, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  Lock, 
  ArrowUpRight, 
  Eye, 
  Images,
  Layers
} from 'lucide-react';
import Markdown from 'react-markdown';
import { supabase } from '../lib/supabase';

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
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  glowColor: string;
  borderAccent: string;
  hoverBorderAccent: string;
  headerBg: string;
  solidBg: string;
  gradientBackground: string;
  accentBtn: string;
  accentBtnHover: string;
  accentBtnText: string;
  dotColor: string;
  lightGlow: string;
}

function getProjectTheme(project: Project, index: number): ThemeConfig {
  const title = (project.title || '').toLowerCase();
  const category = (project.category || '').toLowerCase();

  if (title.includes('unique') || category.includes('empresarial')) {
    return {
      badgeBg: 'bg-cyan-500/10',
      badgeBorder: 'border-cyan-500/30',
      badgeText: 'text-cyan-300',
      glowColor: 'rgba(6, 182, 212, 0.25)',
      borderAccent: 'border-cyan-500/30',
      hoverBorderAccent: 'hover:border-cyan-400/60',
      headerBg: 'bg-[#09151e]',
      solidBg: 'bg-[#080d14]',
      gradientBackground: 'from-cyan-950/40 via-[#080d14] to-[#05080c]',
      accentBtn: 'bg-gradient-to-r from-cyan-500 to-emerald-400',
      accentBtnHover: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.4)]',
      accentBtnText: 'text-zinc-950 font-bold',
      dotColor: 'bg-cyan-400',
      lightGlow: 'bg-cyan-500/10'
    };
  }

  if (title.includes('gestão') || title.includes('gestao') || category.includes('gestão') || category.includes('gestao')) {
    return {
      badgeBg: 'bg-indigo-500/10',
      badgeBorder: 'border-indigo-500/30',
      badgeText: 'text-indigo-300',
      glowColor: 'rgba(99, 102, 241, 0.25)',
      borderAccent: 'border-indigo-500/30',
      hoverBorderAccent: 'hover:border-indigo-400/60',
      headerBg: 'bg-[#0e1224]',
      solidBg: 'bg-[#090b16]',
      gradientBackground: 'from-indigo-950/40 via-[#090b16] to-[#05060d]',
      accentBtn: 'bg-gradient-to-r from-indigo-500 to-blue-500',
      accentBtnHover: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.4)]',
      accentBtnText: 'text-white font-bold',
      dotColor: 'bg-indigo-400',
      lightGlow: 'bg-indigo-500/10'
    };
  }

  if (title.includes('orçamento') || title.includes('orcamento') || category.includes('web')) {
    return {
      badgeBg: 'bg-amber-500/10',
      badgeBorder: 'border-amber-500/30',
      badgeText: 'text-amber-300',
      glowColor: 'rgba(245, 158, 11, 0.25)',
      borderAccent: 'border-amber-500/30',
      hoverBorderAccent: 'hover:border-amber-400/60',
      headerBg: 'bg-[#1b150a]',
      solidBg: 'bg-[#120e06]',
      gradientBackground: 'from-amber-950/40 via-[#120e06] to-[#080603]',
      accentBtn: 'bg-gradient-to-r from-amber-500 to-yellow-400',
      accentBtnHover: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]',
      accentBtnText: 'text-zinc-950 font-bold',
      dotColor: 'bg-amber-400',
      lightGlow: 'bg-amber-500/10'
    };
  }

  // Cyclic fallback
  const themes = [
    {
      badgeBg: 'bg-cyan-500/10',
      badgeBorder: 'border-cyan-500/30',
      badgeText: 'text-cyan-300',
      glowColor: 'rgba(6, 182, 212, 0.25)',
      borderAccent: 'border-cyan-500/30',
      hoverBorderAccent: 'hover:border-cyan-400/60',
      headerBg: 'bg-[#09151e]',
      solidBg: 'bg-[#080d14]',
      gradientBackground: 'from-cyan-950/40 via-[#080d14] to-[#05080c]',
      accentBtn: 'bg-gradient-to-r from-cyan-500 to-blue-500',
      accentBtnHover: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.4)]',
      accentBtnText: 'text-zinc-950 font-bold',
      dotColor: 'bg-cyan-400',
      lightGlow: 'bg-cyan-500/10'
    },
    {
      badgeBg: 'bg-purple-500/10',
      badgeBorder: 'border-purple-500/30',
      badgeText: 'text-purple-300',
      glowColor: 'rgba(168, 85, 247, 0.25)',
      borderAccent: 'border-purple-500/30',
      hoverBorderAccent: 'hover:border-purple-400/60',
      headerBg: 'bg-[#180e22]',
      solidBg: 'bg-[#11091a]',
      gradientBackground: 'from-purple-950/40 via-[#11091a] to-[#08040d]',
      accentBtn: 'bg-gradient-to-r from-purple-500 to-pink-500',
      accentBtnHover: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.4)]',
      accentBtnText: 'text-white font-bold',
      dotColor: 'bg-purple-400',
      lightGlow: 'bg-purple-500/10'
    }
  ];

  return themes[index % themes.length];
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

  const images = (project.images && project.images.length > 0)
    ? project.images
    : [project.image || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop"];

  const currentDisplayImage = images[activeImageIdx] || images[0];

  // Sticky offset using CSS variables for clean responsive support:
  // Mobile: base 0.75rem (~12px), step 1.35rem (~21px)
  // Desktop: base 2rem (~32px, raised up higher), step 1.75rem (~28px, tighter stack showing less of back card)
  const topStickyOffset = `calc(var(--stack-top, 0.75rem) + ${index} * var(--stack-step, 1.35rem))`;

  const formattedIndex = String(index + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  // Pseudo URL for the browser window bar
  const displayUrl = project.link 
    ? project.link.replace(/^https?:\/\//, '').replace(/\/$/, '') 
    : `${(project.title || 'case').toLowerCase().replace(/\s+/g, '-')}.local`;

  // Clicking the card header tab brings this card into full view by scrolling to it
  const handleScrollToCard = () => {
    if (cardRef.current) {
      const isMobile = window.innerWidth < 768;
      const yOffset = isMobile ? -20 : -45;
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
      <div 
        className={`group relative w-full rounded-2xl sm:rounded-3xl lg:rounded-[2.5rem] ${theme.solidBg} bg-gradient-to-br ${theme.gradientBackground} border border-white/10 ${theme.borderAccent} ${theme.hoverBorderAccent} border-t-2 overflow-hidden transition-[border-color,box-shadow] duration-500 shadow-[0_-25px_50px_rgba(0,0,0,0.95),0_25px_60px_-10px_rgba(0,0,0,0.95)] hover:shadow-[0_-25px_60px_rgba(0,0,0,0.95),0_25px_70px_-10px_${theme.glowColor}]`}
      >
        {/* Subtle Ambient Light Glow inside the card */}
        <div 
          className={`absolute -top-24 -right-24 w-80 h-80 ${theme.lightGlow} rounded-full blur-[100px] pointer-events-none transition-opacity duration-700 opacity-60 group-hover:opacity-100`}
        />

        {/* 
          CARD HEADER TAB (Visible "pedacinho da parte de cima" when stacked!)
          Height is calibrated to ~56px-60px so when cards stack, each card's tab remains visible at the top!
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
          title="Clique para destacar este card"
          className={`h-14 sm:h-16 flex items-center justify-between gap-3 px-4 sm:px-8 ${theme.headerBg} border-b border-white/10 relative z-20 cursor-pointer select-none transition-[filter,background-color] hover:brightness-110`}
        >
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            {/* Number Pill */}
            <span className={`inline-flex items-center justify-center font-mono tabular-nums text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md border ${theme.badgeBg} ${theme.badgeBorder} ${theme.badgeText} shrink-0`}>
              CASE {formattedIndex}
            </span>

            {/* Project Title */}
            <span className="font-bold text-sm sm:text-base lg:text-lg text-white truncate group-hover:text-cyan-300 transition-colors">
              {project.title}
            </span>

            {/* Category tag */}
            <span className="hidden md:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-mono text-zinc-400 bg-white/5 border border-white/5 shrink-0">
              {project.category}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {images.length > 1 && (
              <span className="inline-flex items-center gap-1.5 text-zinc-400 text-[10px] sm:text-xs font-mono tabular-nums bg-white/5 px-2.5 py-0.5 rounded-full border border-white/5">
                <Images size={12} aria-hidden="true" className={theme.badgeText} />
                <span>{images.length} telas</span>
              </span>
            )}
            {project.link ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-400 text-[10px] sm:text-xs font-mono bg-emerald-500/10 px-2 sm:px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="hidden sm:inline">Produção</span>
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1 text-zinc-400 text-[10px] font-mono bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                Arquitetura Interna
              </span>
            )}
            <span className="text-zinc-500 font-mono tabular-nums text-[10px] hidden lg:inline">
              {formattedIndex}/{formattedTotal}
            </span>
          </div>
        </div>

        {/* Card Main Grid: Left Details & Right Interactive Showcase */}
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 p-5 sm:p-8 lg:p-10 relative z-10 items-center">
          
          {/* Left Column: Title, Description, Tech Stack & Action Buttons */}
          <div className="lg:col-span-6 flex flex-col justify-between h-full order-2 lg:order-1 min-w-0">
            <div>
              <div className="flex items-center gap-2 mb-2 lg:hidden">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border ${theme.badgeBg} ${theme.badgeBorder} ${theme.badgeText}`}>
                  {project.category}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight mb-4 text-balance">
                <button
                  type="button"
                  onClick={() => onOpenDetails(project, activeImageIdx)}
                  className="text-left hover:text-cyan-200 transition-colors cursor-pointer"
                >
                  {project.title}
                </button>
              </h3>

              {/* Description preview */}
              <div className="text-zinc-300 text-xs sm:text-sm lg:text-base font-normal leading-relaxed mb-6 line-clamp-3 sm:line-clamp-4 prose prose-invert prose-p:my-1 max-w-none text-pretty">
                <Markdown>{project.description}</Markdown>
              </div>

              {/* Technologies Pills */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6 sm:mb-8">
                {project.technologies.map((tech, idx) => (
                  <span 
                    key={idx}
                    className="text-[10px] sm:text-xs font-mono text-zinc-300 bg-white/[0.04] border border-white/10 px-2.5 sm:px-3 py-1 rounded-lg hover:border-white/20 transition-colors"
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
                  className={`inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm ${theme.accentBtn} ${theme.accentBtnText} ${theme.accentBtnHover} transition-[box-shadow,transform,filter] duration-300`}
                >
                  <span>Acessar Projeto</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenDetails(project, activeImageIdx)}
                  className={`inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm ${theme.accentBtn} ${theme.accentBtnText} ${theme.accentBtnHover} transition-[box-shadow,transform,filter] duration-300 cursor-pointer`}
                >
                  <span>Inspecionar Arquitetura</span>
                  <Eye size={16} aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenDetails(project, activeImageIdx)}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-medium text-zinc-300 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-colors text-center cursor-pointer"
              >
                <span>Especificações & Telas</span>
                <Maximize2 size={14} aria-hidden="true" className="text-zinc-400" />
              </button>
            </div>
          </div>

          {/* Right Column: Browser Window Mockup Frame with Interactive Preview */}
          <div className="lg:col-span-6 order-1 lg:order-2 min-w-0">
            <div className="relative rounded-xl sm:rounded-2xl lg:rounded-3xl bg-[#07090e] border border-white/10 shadow-2xl overflow-hidden group/window transition-colors duration-500 group-hover:border-white/20">
              
              {/* Window Controls Header */}
              <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 bg-black/60 border-b border-white/5 select-none">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                </div>

                {/* Window Address Bar */}
                <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/5 rounded-md text-[10px] sm:text-xs font-mono text-zinc-400 max-w-[200px] sm:max-w-[280px] min-w-0">
                  <Lock size={10} aria-hidden="true" className="text-emerald-400 shrink-0" />
                  <span className="truncate">{displayUrl}</span>
                </div>

                {/* Zoom button */}
                <button
                  type="button"
                  onClick={() => onOpenDetails(project, activeImageIdx)}
                  title="Expandir imagem"
                  aria-label={`Expandir imagem do projeto ${project.title}`}
                  className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
                className="relative aspect-[16/10] bg-zinc-950 overflow-hidden cursor-pointer group/image"
              >
                <img 
                  src={currentDisplayImage} 
                  alt={project.title}
                  width={1280}
                  height={800}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover/image:scale-105"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />

                {/* Hover overlay hint */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                  <div className="px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 text-white font-mono text-xs flex items-center gap-2">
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
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-cyan-500 hover:text-black text-white flex items-center justify-center backdrop-blur-md transition-colors border border-white/10 z-20 cursor-pointer"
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 hover:bg-cyan-500 hover:text-black text-white flex items-center justify-center backdrop-blur-md transition-colors border border-white/10 z-20 cursor-pointer"
                      title="Próxima imagem"
                      aria-label="Próxima imagem"
                    >
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>

                    {/* Image indicator dots */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 z-20">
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
                            idx === activeImageIdx ? 'w-4 bg-cyan-400' : 'w-1.5 bg-white/40 hover:bg-white/70'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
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
  const [loading, setLoading] = useState(true);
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
      } finally {
        setLoading(false);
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
      <div className="relative flex flex-col w-full pb-16 [--stack-top:0.75rem] [--stack-step:1.35rem] md:[--stack-top:2rem] md:[--stack-step:1.75rem]">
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
              initial={{ scale: 0.92, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 30, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative w-full max-w-4xl max-h-[92vh] bg-zinc-950 rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col border border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.9)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Image Carousel Header */}
              <div className="w-full h-[32vh] sm:h-[45vh] relative bg-zinc-900 border-b border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                <AnimatePresence mode="wait">
                  <motion.img 
                    key={modalImageIndex}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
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
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/60 hover:bg-cyan-500 hover:text-black text-white rounded-full transition-colors backdrop-blur-md border border-white/10 cursor-pointer"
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/60 hover:bg-cyan-500 hover:text-black text-white rounded-full transition-colors backdrop-blur-md border border-white/10 cursor-pointer"
                      aria-label="Próxima imagem"
                    >
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>

                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 bg-black/70 backdrop-blur-md rounded-full border border-white/10 z-20">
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
                            idx === modalImageIndex ? 'bg-cyan-400 w-5' : 'bg-white/30 hover:bg-white/60 w-2'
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
                  <span className="inline-block px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-bold uppercase tracking-widest rounded-full">
                    {selectedProject.category}
                  </span>
                  {selectedProject.link && (
                    <span className="text-emerald-400 font-mono text-xs flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Disponível em Produção
                    </span>
                  )}
                </div>

                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-6 leading-tight text-balance">
                  {selectedProject.title}
                </h3>

                <div className="prose prose-invert prose-cyan max-w-none text-zinc-300 text-sm sm:text-base font-normal leading-relaxed mb-8 flex-1 text-pretty">
                  <Markdown>{selectedProject.description}</Markdown>
                </div>

                <div className="mt-auto pt-6 border-t border-white/10">
                  <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider block mb-3">
                    Stack & Tecnologias Aplicadas
                  </span>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {selectedProject.technologies.map((tech, i) => (
                      <span key={i} className="text-xs font-mono text-zinc-300 bg-white/5 px-3 py-1 rounded-md border border-white/5">
                        {tech}
                      </span>
                    ))}
                  </div>

                  {selectedProject.link && (
                    <a 
                      href={selectedProject.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full py-3.5 sm:py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-[box-shadow,filter] hover:shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                    >
                      <span>Acessar Aplicação Online</span>
                      <ExternalLink size={18} aria-hidden="true" />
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
