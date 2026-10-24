import { useEffect, useRef } from 'react';

export function NetworkBackground({ mobileOnly = false }: { mobileOnly?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (mobileOnly && window.innerWidth >= 768) return;
    if (!mobileOnly && window.innerWidth < 768) return;
    
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: { x: number, y: number, vx: number, vy: number, color: string, radius: number, phase: number }[] = [];
    let animationFrameId: number;
    let mouse = { x: -1000, y: -1000 };
    let tick = 0;

    const colors = [
      'rgba(44, 165, 150, ',  // Brand Teal (#2ca596)
      'rgba(82, 196, 182, ',  // Light Mint-Teal (#52c4b6)
      'rgba(21, 109, 98, ',   // Deep Petrol Teal (#156d62)
      'rgba(212, 220, 219, ', // Metallic Silver (#d4dcdb)
    ];

    const resize = () => {
      if (mobileOnly && window.innerWidth >= 768) {
        particles = [];
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles(width, height);
    };

    const initParticles = (width: number, height: number) => {
      particles = [];
      const isMobile = width < 768;
      if (mobileOnly && !isMobile) return;
      if (!mobileOnly && isMobile) return;
      
      const count = isMobile ? 34 : 55;
      for (let i = 0; i < count; i++) {
        const color = colors[i % colors.length];
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isMobile ? 0.35 : 0.35),
          vy: (Math.random() - 0.5) * (isMobile ? 0.35 : 0.35),
          color,
          radius: (isMobile ? 1.6 : 1.2) + Math.random() * 1.0,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const draw = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = width < 768 ? 0.85 : 0.7;
      tick += 0.025;
      
      const maxDistance = width < 768 ? 130 : 140;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Subtle pulse on nodes
        const pulse = Math.sin(tick + p.phase) * 0.18;
        let currentRadius = p.radius;
        let opacity = 0.52 + pulse;

        // Interaction with touch/mouse
        const dxMouse = p.x - mouse.x;
        const dyMouse = p.y - mouse.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        
        if (distMouse < 150) {
            const influence = 1 - distMouse / 150;
            currentRadius += influence * 1.4;
            opacity += influence * 0.45;
            
            p.x += dxMouse * 0.005;
            p.y += dyMouse * 0.005;
            
            ctx.beginPath();
            ctx.strokeStyle = `${p.color}${0.25 * influence})`;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${opacity})`;
        ctx.fill();

        // Connect nodes
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            let connectionOpacity = 0.24 * (1 - dist / maxDistance);
            if (distMouse < 150) {
              connectionOpacity += (1 - distMouse / 150) * 0.2;
            }
            
            ctx.beginPath();
            ctx.strokeStyle = `${p.color}${connectionOpacity})`;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mobileOnly]);

  return (
    <canvas 
      ref={canvasRef} 
      aria-hidden="true"
      className={`${
        mobileOnly ? "block md:hidden opacity-80" : "hidden md:block opacity-40"
      } absolute inset-0 w-full h-full z-0 pointer-events-none mix-blend-screen`} 
    />
  );
}
