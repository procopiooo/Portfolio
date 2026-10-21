import { useEffect, useRef } from 'react';

export function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.innerWidth < 768) return;
    
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: { x: number, y: number, vx: number, vy: number, color: string, radius: number }[] = [];
    let animationFrameId: number;
    let mouse = { x: -1000, y: -1000 };

    const colors = [
      'rgba(44, 165, 150, ',  // Brand Teal (#2ca596)
      'rgba(82, 196, 182, ',  // Light Mint-Teal (#52c4b6)
      'rgba(21, 109, 98, ',   // Deep Petrol Teal (#156d62)
      'rgba(212, 220, 219, ', // Metallic Silver (#d4dcdb)
    ];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const isMobile = window.innerWidth < 768;
      // Do not render particles on mobile for much better performance
      if (isMobile) return;
      
      const count = 55;
      for (let i = 0; i < count; i++) {
        const color = colors[i % colors.length];
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          color,
          radius: 1.2 + Math.random() * 0.8,
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 0.6;
      
      const maxDistance = 140;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // Draw node
        let currentRadius = p.radius;
        let opacity = 0.35;

        // Interaction with mouse
        const dxMouse = p.x - mouse.x;
        const dyMouse = p.y - mouse.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        
        if (distMouse < 160) {
            const influence = 1 - distMouse / 160;
            currentRadius += influence * 1.5;
            opacity += influence * 0.5;
            
            p.x += dxMouse * 0.006;
            p.y += dyMouse * 0.006;
            
            // Connect to mouse with neon beam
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
            let connectionOpacity = 0.12 * (1 - dist / maxDistance);
            if (distMouse < 160) {
              connectionOpacity += (1 - distMouse / 160) * 0.2;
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
      mouse.y = e.clientY + window.scrollY;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="hidden md:block absolute top-0 left-0 w-full h-[100vh] z-0 pointer-events-none opacity-40 mix-blend-screen" 
    />
  );
}
