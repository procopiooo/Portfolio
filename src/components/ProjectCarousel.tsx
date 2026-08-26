import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, X, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import Markdown from "react-markdown";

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

export const fallbackProjects: Project[] = [
  {
    title: "Pandora System",
    description: "Plataforma avançada de gestão com tabelas complexas, relatórios dinâmicos e controle de acesso baseado em roles. Interface construída com foco absoluto em usabilidade.",
    image: "/homenetsys.png",
    technologies: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    category: "Sistema Destacado",
    link: "#"
  },
  {
    title: "HomeNet Telecom",
    description: "Sistema de gestão desenvolvido para a HomeNet Telecom. Foco em otimizar processos internos.",
    image: "/homenetsys.png",
    technologies: ["Telecom", "Gestão"],
    category: "Sistema",
    link: "https://www.instagram.com/homenetprovedor?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
  },
  {
    title: "ZDR Play",
    description: "Plataforma web ZDR Play. Desenvolvida com foco em alta performance e entrega de conteúdo.",
    image: "/ZDRPlay.png",
    technologies: ["Web", "Plataforma"],
    category: "Streaming",
    link: "https://zdplay.vercel.app/"
  }
];

export function ProjectCarousel() {
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const q = query(collection(db, 'portfolio_projects'));
        const querySnapshot = await getDocs(q);
        
        const fetchedProjects: Project[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          fetchedProjects.push({
            id: doc.id,
            title: data.title || '',
            description: data.description || '',
            image: data.image_url || data.image || '', 
            images: data.images || (data.image_url || data.image ? [data.image_url || data.image] : []),
            technologies: data.technologies || [],
            category: data.category || '',
            link: data.link || ''
          });
        });

        if (fetchedProjects.length > 0) {
          setProjects(fetchedProjects);
        }
      } catch (error) {
        console.error("Erro ao buscar projetos do Firebase:", error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchProjects();
  }, []);

  useEffect(() => {
    const updateWidth = () => {
      if (carouselRef.current) {
        setWidth(carouselRef.current.scrollWidth - carouselRef.current.offsetWidth);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    
    const timeout = setTimeout(updateWidth, 500);
    
    return () => {
      window.removeEventListener('resize', updateWidth);
      clearTimeout(timeout);
    };
  }, [projects, loading]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
      
      // Handle left/right arrows for images
      if (selectedProject && selectedProject.images && selectedProject.images.length > 1) {
        if (e.key === 'ArrowRight') {
          nextImage();
        } else if (e.key === 'ArrowLeft') {
          prevImage();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, currentImageIndex]);

  const nextImage = () => {
    if (selectedProject?.images) {
      setCurrentImageIndex((prev) => (prev + 1) % selectedProject.images!.length);
    }
  };

  const prevImage = () => {
    if (selectedProject?.images) {
      setCurrentImageIndex((prev) => (prev - 1 + selectedProject.images!.length) % selectedProject.images!.length);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 w-full">
        <div className="w-8 h-8 rounded-full border-2 border-fuchsia-500 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full relative px-6 md:px-12 max-w-7xl mx-auto">
      <motion.div ref={carouselRef} className="overflow-hidden cursor-grab active:cursor-grabbing">
        <motion.div 
          drag="x" 
          dragConstraints={{ right: 0, left: -width }} 
          className="flex gap-6 md:gap-8 w-max"
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => {
            setTimeout(() => setIsDragging(false), 150);
          }}
        >
          {projects.map((project, idx) => (
            <motion.div 
              key={project.id || idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="w-[85vw] md:w-[450px] lg:w-[500px] shrink-0"
            >
              <div className="group relative h-full flex flex-col rounded-3xl md:rounded-[2.5rem] bg-zinc-900/40 border border-white/5 hover:border-fuchsia-500/30 overflow-hidden transition-all duration-500 hover:shadow-[0_8px_40px_rgba(217,70,239,0.1)] select-none">
                <div 
                  className="relative aspect-[16/10] overflow-hidden bg-zinc-800 cursor-pointer group/image"
                  onClick={() => {
                    if (!isDragging) {
                      setSelectedProject(project);
                      setCurrentImageIndex(0);
                    }
                  }}
                >
                  <img 
                    src={project.image || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop"} 
                    alt={project.title} 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover/image:scale-105 transition-all duration-700 pointer-events-none"
                    draggable={false}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center z-10">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20 text-white">
                      <Maximize2 size={24} />
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-90 hidden md:block"></div>
                  <div className="absolute bottom-3 md:bottom-4 left-4 md:left-6 flex gap-2 z-20">
                    <span className="px-2 md:px-3 py-1 bg-fuchsia-500/20 md:bg-fuchsia-500/20 border border-fuchsia-500/30 md:border-fuchsia-500/30 text-fuchsia-400 text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full backdrop-blur-md shadow-[0_0_10px_rgba(217,70,239,0.2)] md:shadow-none">
                      {project.category}
                    </span>
                  </div>
                </div>
                
                <div className="p-5 md:p-8 flex-1 flex flex-col bg-gradient-to-b from-[#0a0a0a] to-[#050505] md:bg-[#0a0a0a]">
                  <div className="flex gap-1.5 md:gap-2 flex-wrap mb-3 md:mb-4">
                    {project.technologies.map((tech, i) => (
                      <span key={i} className="text-[9px] md:text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                        #{tech}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold mb-5 md:mb-6 group-hover:text-fuchsia-400 transition-colors flex-1">{project.title}</h3>
                  {project.link && (
                    <div className="mt-auto">
                      <a 
                        href={project.link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center md:justify-start w-full md:w-auto h-12 md:h-auto rounded-xl md:rounded-none bg-white/5 md:bg-transparent border border-white/10 md:border-transparent gap-2 text-xs md:text-sm font-bold uppercase tracking-widest text-white hover:text-fuchsia-400 transition-colors group/link"
                        onClick={(e) => {
                          if (isDragging) e.preventDefault();
                        }}
                      >
                        Ver Projeto <ExternalLink size={16} className="group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 transition-transform" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      <div className="mt-8 flex justify-center items-center gap-3 text-zinc-500 opacity-50 hidden md:flex">
        <div className="w-12 h-px bg-zinc-700"></div>
        <span className="text-xs font-mono uppercase tracking-widest">Arraste para explorar</span>
        <div className="w-12 h-px bg-zinc-700"></div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md"
            onClick={() => setSelectedProject(null)}
          >
            <button 
              className="absolute top-4 right-4 sm:top-8 sm:right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors z-50 backdrop-blur-md"
              onClick={() => setSelectedProject(null)}
            >
              <X size={24} />
            </button>
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-5xl max-h-[90vh] bg-zinc-950 rounded-2xl sm:rounded-[2.5rem] overflow-hidden flex flex-col md:flex-row border border-white/10 shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-full md:w-1/2 h-64 md:h-auto relative bg-zinc-900 border-r border-white/5 flex flex-col justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img 
                    key={currentImageIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    src={selectedProject.images && selectedProject.images.length > 0 ? selectedProject.images[currentImageIndex] : (selectedProject.image || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop")} 
                    alt={`${selectedProject.title} - Imagem ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent md:hidden pointer-events-none"></div>
                
                {selectedProject.images && selectedProject.images.length > 1 && (
                  <>
                    <button 
                      onClick={(e) => { e.stopPropagation(); prevImage(); }}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-fuchsia-500 hover:text-black text-white rounded-full transition-colors backdrop-blur-md"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); nextImage(); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-fuchsia-500 hover:text-black text-white rounded-full transition-colors backdrop-blur-md"
                    >
                      <ChevronRight size={20} />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                      {selectedProject.images.map((_, idx) => (
                        <div 
                          key={idx} 
                          onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(idx); }}
                          className={`w-2 h-2 rounded-full cursor-pointer transition-all ${idx === currentImageIndex ? 'bg-fuchsia-500 w-4' : 'bg-white/40 hover:bg-white/80'}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
              
              <div className="w-full md:w-1/2 p-8 sm:p-12 flex flex-col overflow-y-auto">
                <span className="inline-block px-3 py-1 bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 text-xs font-bold uppercase tracking-widest rounded-full w-max mb-6">
                  {selectedProject.category}
                </span>
                
                <h3 className="text-3xl sm:text-4xl font-bold text-white mb-6 leading-tight">{selectedProject.title}</h3>
                
                <div className="prose prose-invert prose-fuchsia max-w-none text-zinc-400 text-sm sm:text-base font-light leading-relaxed mb-8 flex-1">
                  <Markdown>{selectedProject.description}</Markdown>
                </div>
                
                <div className="mt-auto">
                  <div className="flex gap-2 flex-wrap mb-8">
                    {selectedProject.technologies.map((tech, i) => (
                      <span key={i} className="text-xs font-mono text-zinc-500 bg-white/5 px-3 py-1 rounded-md border border-white/5">
                        {tech}
                      </span>
                    ))}
                  </div>
                  
                  {selectedProject.link && (
                    <a 
                      href={selectedProject.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full py-4 bg-fuchsia-500 text-black rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:shadow-[0_0_30px_rgba(217,70,239,0.3)] hover:bg-fuchsia-400"
                    >
                      Visitar Aplicação <ExternalLink size={18} />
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
