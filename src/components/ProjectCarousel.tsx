import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';

export const projects = [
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
            <div className="group relative h-full flex flex-col rounded-[2.5rem] bg-zinc-900/40 border border-white/5 hover:border-emerald-500/30 overflow-hidden transition-all duration-500 hover:shadow-[0_8px_40px_rgba(16,185,129,0.1)] select-none">
              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-800">
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 pointer-events-none"
                  draggable={false}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-90"></div>
                <div className="absolute bottom-4 left-6 flex gap-2">
                  <span className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-widest rounded-full backdrop-blur-md">
                    {project.category}
                  </span>
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col bg-[#0a0a0a]">
                <div className="flex gap-2 flex-wrap mb-4">
                  {project.technologies.map((tech, i) => (
                    <span key={i} className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                      #{tech}
                    </span>
                  ))}
                </div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-emerald-400 transition-colors">{project.title}</h3>
                <p className="text-sm text-zinc-400 font-light leading-relaxed mb-8 flex-1">
                  {project.description}
                </p>
                {project.link && (
                  <div className="mt-auto">
                    <a 
                      href={project.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-white hover:text-emerald-400 transition-colors group/link"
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
  );
}
