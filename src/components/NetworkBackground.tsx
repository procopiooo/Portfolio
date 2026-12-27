import { useEffect, useRef } from 'react';

/**
 * Malha de rede animada (nós + enlaces + pacotes de dados trafegando).
 *
 * - Roda em todos os tamanhos de tela, com densidade proporcional à área.
 * - Pausa sozinha quando sai da tela ou quando a aba fica em segundo plano.
 * - Com `prefers-reduced-motion`, desenha um único quadro estático.
 * - No desktop fica mais discreta para não competir com o monograma do Hero.
 * - `density` multiplica a quantidade de nós (a camada de fundo do site usa menos).
 * - `paused` congela a animação (ex.: a camada de fundo para enquanto o Hero, que tem a
 *   própria malha, está na tela), evitando duas malhas rodando ao mesmo tempo.
 * - Reage ao mouse e também ao toque no celular (ao tocar ou arrastar).
 */
export function NetworkBackground({
  className = '',
  density = 1,
  paused = false,
}: {
  className?: string;
  density?: number;
  paused?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const controlsRef = useRef<{ start: () => void; stop: () => void } | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) controlsRef.current?.stop();
    else controlsRef.current?.start();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduceMotion = motionQuery.matches;

    type Node = { x: number; y: number; vx: number; vy: number; color: string; radius: number; phase: number };
    type Packet = { from: number; to: number; progress: number; speed: number };

    let nodes: Node[] = [];
    let packets: Packet[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let tick = 0;
    let visible = true;
    let running = false;
    const mouse = { x: -1000, y: -1000 };

    // Cores dos nós (a opacidade vem do globalAlpha)
    const colors = ['#4ef0dc', '#12cdb7', '#f4f7f6', '#3d8bff'];
    const LINK_COLOR = '#12cdb7';
    const PACKET_COLOR = '#4ef0dc';

    const init = () => {
      nodes = [];
      packets = [];
      const isMobile = width < 768;
      // ~1 nó a cada 16k px², limitado para manter o custo O(n²) baixo
      const base = Math.max(28, Math.min(isMobile ? 46 : 70, Math.round((width * height) / 16000)));
      const count = Math.max(14, Math.round(base * density));
      const speed = isMobile ? 0.7 : 0.32;
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          color: colors[i % colors.length],
          radius: (isMobile ? 1.9 : 1.3) + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    // Enlaces agrupados em poucas faixas de opacidade: um único stroke por faixa
    // em vez de um por linha (é o que mais pesava por quadro).
    const BUCKETS = 5;
    const linkPaths: Path2D[] = [];
    const packetPath = { halo: new Path2D(), core: new Path2D() };

    /** `step` = quantos quadros de 60 fps se passaram (o movimento não depende do fps real). */
    const drawFrame = (advance: boolean, step = 1) => {
      ctx.clearRect(0, 0, width, height);
      if (advance) tick += 0.035 * step;

      const isMobile = width < 768;
      const maxDist = isMobile ? 140 : 150;
      const maxDist2 = maxDist * maxDist;
      const mouseRadius = 170;
      const mouseRadius2 = mouseRadius * mouseRadius;
      const mouseOn = mouse.x > -500;

      for (let b = 0; b < BUCKETS; b++) linkPaths[b] = new Path2D();
      const mouseLinks = new Path2D();

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        if (advance) {
          p.x += p.vx * step;
          p.y += p.vy * step;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
        }

        let radius = p.radius;
        let opacity = Math.min(1, Math.max(0.35, 0.78 + Math.sin(tick + p.phase) * 0.22));

        let near = 0;
        if (mouseOn) {
          const dxm = p.x - mouse.x;
          const dym = p.y - mouse.y;
          const dm2 = dxm * dxm + dym * dym;
          if (dm2 < mouseRadius2) {
            near = 1 - Math.sqrt(dm2) / mouseRadius;
            radius += near * 1.6;
            opacity = Math.min(1, opacity + near * 0.3);
            if (advance) {
              p.x += dxm * 0.004 * step;
              p.y += dym * 0.004 * step;
            }
            mouseLinks.moveTo(p.x, p.y);
            mouseLinks.lineTo(mouse.x, mouse.y);
          }
        }

        ctx.globalAlpha = opacity * 0.2;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxDist2) {
            const strength = 1 - Math.sqrt(d2) / maxDist + near * 0.5;
            const b = Math.min(BUCKETS - 1, Math.floor(strength * BUCKETS));
            linkPaths[b].moveTo(p.x, p.y);
            linkPaths[b].lineTo(q.x, q.y);

            if (advance && packets.length < 9 && Math.random() < 0.0022 * step) {
              packets.push({ from: i, to: j, progress: 0, speed: 0.016 + Math.random() * 0.016 });
            }
          }
        }
      }

      ctx.lineWidth = isMobile ? 1.05 : 0.7;
      ctx.strokeStyle = LINK_COLOR;
      for (let b = 0; b < BUCKETS; b++) {
        ctx.globalAlpha = 0.08 + (b / (BUCKETS - 1)) * 0.38;
        ctx.stroke(linkPaths[b]);
      }
      if (mouseOn) {
        ctx.globalAlpha = 0.3;
        ctx.stroke(mouseLinks);
      }

      packetPath.halo = new Path2D();
      packetPath.core = new Path2D();
      for (let k = packets.length - 1; k >= 0; k--) {
        const pkt = packets[k];
        const a = nodes[pkt.from];
        const b = nodes[pkt.to];
        if (!a || !b) { packets.splice(k, 1); continue; }
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        if (dx * dx + dy * dy > maxDist2 * 1.32) { packets.splice(k, 1); continue; }
        pkt.progress += pkt.speed * step;
        if (pkt.progress >= 1) { packets.splice(k, 1); continue; }
        const px = a.x + dx * pkt.progress;
        const py = a.y + dy * pkt.progress;
        packetPath.halo.moveTo(px + 7, py);
        packetPath.halo.arc(px, py, 7, 0, Math.PI * 2);
        packetPath.core.moveTo(px + 2.8, py);
        packetPath.core.arc(px, py, 2.8, 0, Math.PI * 2);
      }
      if (packets.length) {
        ctx.fillStyle = PACKET_COLOR;
        ctx.globalAlpha = 0.3;
        ctx.fill(packetPath.halo);
        ctx.globalAlpha = 0.95;
        ctx.fill(packetPath.core);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      // Ignora mudanças mínimas de altura (barra de endereço do celular) para não reiniciar a malha
      if (Math.abs(rect.width - width) < 1 && Math.abs(rect.height - height) < 80 && nodes.length > 0) return;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      // Até 1.5x: no celular a diferença de nitidez é mínima e o custo cai bastante
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
      if (reduceMotion) drawFrame(false);
    };

    // Limita a ~30 fps no celular e ~45 no desktop: a malha é lenta, e isso libera o
    // processador para a rolagem e as outras animações.
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const minGap = width < 768 ? 1000 / 30 : 1000 / 45;
      if (last && now - last < minGap - 1) return;
      const step = last ? Math.min(3, (now - last) / (1000 / 60)) : 1;
      last = now;
      drawFrame(true, step);
    };

    const start = () => {
      if (running || reduceMotion || pausedRef.current || !visible || document.hidden) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    let touchTimer = 0;
    const onPointerMove = (e: PointerEvent) => {
      window.clearTimeout(touchTimer);
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    // No toque, o ponteiro termina em pointerup ou (quando vira rolagem) pointercancel.
    // A reação fica um instante na tela depois do toque, para dar para ver.
    const clearTouch = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        window.clearTimeout(touchTimer);
        touchTimer = window.setTimeout(() => {
          mouse.x = -1000;
          mouse.y = -1000;
        }, 900);
      }
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => {
      reduceMotion = motionQuery.matches;
      if (reduceMotion) {
        stop();
        drawFrame(false);
      } else {
        start();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => resize());
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    controlsRef.current = { start, stop };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerMove, { passive: true });
    window.addEventListener('pointerup', clearTouch, { passive: true });
    window.addEventListener('pointercancel', clearTouch, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener('change', onMotionChange);

    resize();
    start();

    return () => {
      stop();
      window.clearTimeout(touchTimer);
      io.disconnect();
      ro.disconnect();
      controlsRef.current = null;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('pointerup', clearTouch);
      window.removeEventListener('pointercancel', clearTouch);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener('change', onMotionChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none ${className}`}
    />
  );
}
