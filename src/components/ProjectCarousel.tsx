import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ExternalLink, X, Maximize2 } from 'lucide-react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Project {
  id?: string;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  category: string;
  link: string;
}

export const fallbackProjects: Project[] = [
  {
    title: "HomeNet Telecom",
    description: "Sistema de gestão desenvolvido para a HomeNet Telecom. Atualmente em fase de desenvolvimento ativo, com foco em otimizar processos internos e o atendimento ao cliente do provedor.",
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
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showDetails, setShowDetails] = useState(false);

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
            image: data.image_url || data.image || '', // Fallback to image if image_url isn't set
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

  // Close modal on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(Math.ceil(scrollLeft) < scrollWidth - clientWidth - 5);
    }
  };

  const scrollBy = (amount: number) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    if (carouselRef.current) {
      setStartX(e.pageX - carouselRef.current.offsetLeft);
      setScrollLeft(carouselRef.current.scrollLeft);
      carouselRef.current.style.scrollSnapType = 'none';
      carouselRef.current.style.scrollBehavior = 'auto';
    }
  };

  const onMouseLeave = () => {
    setIsDragging(false);
    if (carouselRef.current) {
      carouselRef.current.style.scrollSnapType = 'x mandatory';
      carouselRef.current.style.scrollBehavior = 'smooth';
    }
  };

  const onMouseUp = () => {
    setIsDragging(false);
    if (carouselRef.current) {
      carouselRef.current.style.scrollSnapType = 'x mandatory';
      carouselRef.current.style.scrollBehavior = 'smooth';
    }
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !carouselRef.current) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = (x - startX) * 2; 
    carouselRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <>
      <div className="relative group/carousel w-full">
      <div className="absolute top-1/2 -translate-y-1/2 -left-4 md:-left-8 z-20 pointer-events-none">
        <button 
          onClick={() => scrollBy(-400)} 
          disabled={!canScrollLeft}
          className={`p-3 rounded-full bg-zinc-900 border border-white/10 text-white shadow-xl transition-all pointer-events-auto ${!canScrollLeft ? 'opacity-0 scale-90' : 'opacity-100 hover:bg-emerald-500 hover:text-black hover:scale-110'}`}
        >
          <ChevronLeft size={24} />
        </button>
      </div>
      <div className="absolute top-1/2 -translate-y-1/2 -right-4 md:-right-8 z-20 pointer-events-none">
        <button 
          onClick={() => scrollBy(400)} 
          disabled={!canScrollRight}
          className={`p-3 rounded-full bg-zinc-900 border border-white/10 text-white shadow-xl transition-all pointer-events-auto ${!canScrollRight ? 'opacity-0 scale-90' : 'opacity-100 hover:bg-emerald-500 hover:text-black hover:scale-110'}`}
        >
          <ChevronRight size={24} />
        </button>
      </div>
      
      <div 
        ref={carouselRef}
        onScroll={handleScroll}
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeave}
        onMouseUp={onMouseUp}
        onMouseMove={onMouseMove}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-12 pt-4 px-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden cursor-grab active:cursor-grabbing w-full scroll-smooth"
      >
        {projects.map((project, idx) => (
          <motion.div 
            key={idx} 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: idx * 0.1, duration: 0.5 }}
            className="w-[85vw] md:w-[450px] lg:w-[500px] snap-center shrink-0"
          >
            <div className="group relative h-full flex flex-col rounded-3xl md:rounded-[2.5rem] bg-zinc-900/40 border border-white/5 hover:border-emerald-500/30 overflow-hidden transition-all duration-500 hover:shadow-[0_8px_40px_rgba(16,185,129,0.1)] select-none">
              <div 
                className="relative aspect-[16/10] overflow-hidden bg-zinc-800 cursor-pointer group/image"
                onClick={() => {
                  if (isDragging) return;
                  setSelectedProject(project);
                  setShowDetails(false);
                }}
              >
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover/image:scale-105 transition-all duration-700 pointer-events-none"
                  draggable={false}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center z-10">
                  <div className="p-3 bg-black/50 rounded-full text-white backdrop-blur-sm transform scale-90 group-hover/image:scale-100 transition-all">
                    <Maximize2 size={24} />
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-90 hidden md:block"></div>
                <div className="absolute bottom-3 md:bottom-4 left-4 md:left-6 flex gap-2 z-20">
                  <span className="px-2 md:px-3 py-1 bg-emerald-500/20 md:bg-emerald-500/20 border border-emerald-500/30 md:border-emerald-500/30 text-emerald-400 text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full backdrop-blur-md shadow-[0_0_10px_rgba(16,185,129,0.2)] md:shadow-none">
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
                <h3 className="text-xl md:text-2xl font-bold mb-5 md:mb-6 group-hover:text-emerald-400 transition-colors flex-1">{project.title}</h3>
                {project.link && (
                  <div className="mt-auto">
                    <a 
                      href={project.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center md:justify-start w-full md:w-auto h-12 md:h-auto rounded-xl md:rounded-none bg-white/5 md:bg-transparent border border-white/10 md:border-transparent gap-2 text-xs md:text-sm font-bold uppercase tracking-widest text-white hover:text-emerald-400 transition-colors group/link"
                      onClick={(e) => {
                        // Prevent click if dragging
                        if (isDragging) e.preventDefault();
                      }}
                    >
                      Acessar Projeto <ExternalLink size={16} className="group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>

    {/* Modal de Imagem */}
    <AnimatePresence>
      {selectedProject && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 md:p-8 backdrop-blur-md"
          onClick={() => {
            setSelectedProject(null);
            setShowDetails(false);
          }}
        >
          <button 
            className="absolute top-6 right-6 text-white hover:text-emerald-400 transition-colors bg-white/10 hover:bg-white/20 p-3 rounded-full backdrop-blur-md z-50"
            onClick={() => {
              setSelectedProject(null);
              setShowDetails(false);
            }}
          >
            <X size={24} />
          </button>
          
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full flex flex-col items-center justify-center max-h-screen py-8 pointer-events-none"
          >
            <div 
              className={`relative w-full rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 pointer-events-auto ${showDetails ? 'max-w-4xl bg-zinc-900 border border-white/10' : 'max-w-6xl'}`}
              onClick={(e) => e.stopPropagation()}
            >
              <img 
                src={selectedProject.image} 
                alt={selectedProject.title} 
                className={`w-full object-contain transition-all duration-500 ${showDetails ? 'max-h-[50vh]' : 'max-h-[85vh]'}`}
                draggable={false}
              />
              
              {!showDetails && (
                <button
                  onClick={() => setShowDetails(true)}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/10 rounded-full text-white text-sm font-bold uppercase tracking-widest transition-all hover:scale-105"
                >
                  Ver Descrição
                </button>
              )}
            </div>
            
            <AnimatePresence>
              {showDetails && (
                <motion.div 
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  className="text-center w-full max-w-4xl px-4 pointer-events-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="text-2xl font-bold text-white mb-3">{selectedProject.title}</h3>
                  <p className="text-zinc-400 max-w-3xl mx-auto text-base font-light leading-relaxed">
                    {selectedProject.description}
                  </p>
                  <div className="flex gap-2 justify-center mt-6">
                    {selectedProject.technologies.map((tech, i) => (
                      <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-mono text-zinc-300 uppercase tracking-widest">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="mt-8 px-6 py-2 bg-transparent border border-white/20 hover:border-white/50 rounded-full text-white text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    Ocultar Descrição
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  </>
  );
}
