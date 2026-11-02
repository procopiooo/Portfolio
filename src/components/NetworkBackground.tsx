import { useEffect, useRef } from 'react';

export function NetworkBackground({ mobileOnly = false }: { mobileOnly?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (mobileOnly && window.innerWidth >= 1024) return;
    if (!mobileOnly && window.innerWidth < 1024) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      radius: number;
      phase: number;
    }[] = [];
    let pulses: {
      fromIdx: number;
      toIdx: number;
      progress: number;
      speed: number;
    }[] = [];
    let animationFrameId: number;
    let mouse = { x: -1000, y: -1000 };
    let tick = 0;

    const colors = [
      'rgba(82, 196, 182, ',  // Light Mint-Teal (#52c4b6)
      'rgba(44, 165, 150, ',  // Brand Teal (#2ca596)
      'rgba(244, 247, 246, ', // Platinum White (#f4f7f6)
      'rgba(44, 165, 150, ',  // Brand Teal (#2ca596)
    ];

    const resize = () => {
      if (mobileOnly && window.innerWidth >= 1024) {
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
      pulses = [];
      const isMobile = width < 768;
      if (mobileOnly && !isMobile) return;
      if (!mobileOnly && isMobile) return;
      
      const count = isMobile ? 42 : 55;
      for (let i = 0; i < count; i++) {
        const color = colors[i % colors.length];
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isMobile ? 0.55 : 0.35),
          vy: (Math.random() - 0.5) * (isMobile ? 0.55 : 0.35),
          color,
          radius: (isMobile ? 2.1 : 1.4) + Math.random() * 1.3,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const draw = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);
      tick += 0.035;
      
      const isMobile = width < 768;
      const maxDistance = isMobile ? 145 : 140;

      // Subtle floating ambient glow orbs in background on mobile
      if (isMobile) {
        const orb1X = width * (0.28 + Math.sin(tick * 0.35) * 0.22);
        const orb1Y = height * (0.32 + Math.cos(tick * 0.28) * 0.18);
        const grad1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, 210);
        grad1.addColorStop(0, 'rgba(44, 165, 150, 0.16)');
        grad1.addColorStop(1, 'rgba(44, 165, 150, 0)');
        ctx.fillStyle = grad1;
        ctx.fillRect(0, 0, width, height);

        const orb2X = width * (0.72 + Math.cos(tick * 0.3) * 0.2);
        const orb2Y = height * (0.68 + Math.sin(tick * 0.25) * 0.18);
        const grad2 = ctx.createRadialGradient(orb2X, orb2Y, 10, orb2X, orb2Y, 220);
        grad2.addColorStop(0, 'rgba(82, 196, 182, 0.13)');
        grad2.addColorStop(1, 'rgba(82, 196, 182, 0)');
        ctx.fillStyle = grad2;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.lineWidth = isMobile ? 1.15 : 0.7;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Pulse on nodes
        const pulse = Math.sin(tick + p.phase) * 0.22;
        let currentRadius = p.radius;
        let opacity = Math.min(1, Math.max(0.35, 0.78 + pulse));

        // Interaction with touch/mouse
        const dxMouse = p.x - mouse.x;
        const dyMouse = p.y - mouse.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        
        if (distMouse < 160) {
          const influence = 1 - distMouse / 160;
          currentRadius += influence * 1.6;
          opacity = Math.min(1, opacity + influence * 0.3);
          
          p.x += dxMouse * 0.005;
          p.y += dyMouse * 0.005;
          
          ctx.beginPath();
          ctx.strokeStyle = `${p.color}${0.45 * influence})`;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        // Outer soft halo for each node
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${opacity * 0.22})`;
        ctx.fill();

        // Core bright node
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
            let connectionOpacity = 0.45 * (1 - dist / maxDistance);
            if (distMouse < 160) {
              connectionOpacity += (1 - distMouse / 160) * 0.25;
            }
            
            ctx.beginPath();
            ctx.strokeStyle = `${p.color}${connectionOpacity})`;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();

            // Randomly spawn data packets traveling along active links
            if (pulses.length < 8 && Math.random() < 0.0025) {
              pulses.push({
                fromIdx: i,
                toIdx: j,
                progress: 0,
                speed: 0.018 + Math.random() * 0.015,
              });
            }
          }
        }
      }

      // Draw traveling data packets along network lines
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pkt = pulses[k];
        const p1 = particles[pkt.fromIdx];
        const p2 = particles[pkt.toIdx];
        if (!p1 || !p2) {
          pulses.splice(k, 1);
          continue;
        }
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxDistance * 1.15) {
          pulses.splice(k, 1);
          continue;
        }
        pkt.progress += pkt.speed;
        if (pkt.progress >= 1) {
          pulses.splice(k, 1);
          continue;
        }
        const px = p1.x + dx * pkt.progress;
        const py = p1.y + dy * pkt.progress;

        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(82, 196, 182, 0.95)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(44, 165, 150, 0.32)';
        ctx.fill();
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
        mobileOnly ? "block md:hidden opacity-100" : "hidden md:block opacity-40"
      } absolute inset-0 w-full h-full z-10 pointer-events-none`} 
    />
  );
}
