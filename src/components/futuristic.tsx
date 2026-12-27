import { ReactNode, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useFinePointer } from './motion';

/**
 * Peças do visual "painel de rede": título de terminal, cantos de mira (HUD),
 * rastro de luz do cursor, glitch nos títulos de seção e o status de rede do rodapé.
 * Tudo desliga ou fica estático com prefers-reduced-motion.
 */

/* --------------------------------------------------------------------------
   Título de terminal: digita linha por linha, com o cursor piscando
   -------------------------------------------------------------------------- */

type Line = { text: string; className: string; wrapperClassName?: string };

/**
 * Digita as linhas em sequência. O texto completo fica reservado (invisível) para a
 * altura e a largura não pularem enquanto digita. O cursor fica na linha em digitação e,
 * no fim, continua piscando na última. Os leitores de tela leem o aria-label do <h1>.
 */
export function TerminalHeading({
  lines,
  startDelay = 0.35,
  speed = 0.055,
}: {
  lines: Line[];
  startDelay?: number;
  speed?: number;
}) {
  const reduce = useReducedMotion();
  const total = lines.reduce((n, l) => n + l.text.length, 0);
  const [count, setCount] = useState(reduce ? total : 0);

  useEffect(() => {
    if (reduce) {
      setCount(total);
      return;
    }
    setCount(0);
    let n = 0;
    let timer = 0;
    const tick = () => {
      n += 1;
      setCount(n);
      if (n < total) timer = window.setTimeout(tick, speed * 1000 * (0.7 + Math.random() * 0.6));
    };
    timer = window.setTimeout(tick, startDelay * 1000);
    return () => window.clearTimeout(timer);
  }, [reduce, total, speed, startDelay]);

  let used = 0;
  return (
    <>
      {lines.map((line, i) => {
        const shown = Math.max(0, Math.min(line.text.length, count - used));
        const lineStart = used;
        used += line.text.length;
        const typingHere = count >= lineStart && (count < used || i === lines.length - 1);
        const caretHere = typingHere;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={line.wrapperClassName}
          >
            <span className={`relative block ${line.className}`}>
              <span className="invisible">{line.text}</span>
              <span className="absolute inset-0">
                {line.text.slice(0, shown)}
                {caretHere && <span className="terminal-caret" />}
              </span>
            </span>
          </span>
        );
      })}
    </>
  );
}

/* --------------------------------------------------------------------------
   HUD
   -------------------------------------------------------------------------- */

/** Cantos de mira dentro de um card. O card precisa ser `relative` e ter a classe `group`. */
export function HudCorners() {
  return <span aria-hidden="true" className="hud-corners" />;
}

/** Envolve um título e dá um glitch rápido uma vez, quando ele entra na tela. */
export function GlitchOnView({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  return (
    <motion.div
      className={`${className} ${on && !reduce ? 'glitch-in' : ''}`}
      onViewportEnter={() => setOn(true)}
      viewport={{ once: true, amount: 0.6 }}
    >
      {children}
    </motion.div>
  );
}

/* --------------------------------------------------------------------------
   Rastro de luz do cursor (só desktop com mouse)
   -------------------------------------------------------------------------- */

export function CursorTrail() {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const enabled = fine && !reduce;

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const LIFE = 420; // ms que cada ponto do rastro fica na tela
    const points: { x: number; y: number; t: number }[] = [];
    let frame = 0;
    let running = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const now = performance.now();
      while (points.length && now - points[0].t > LIFE) points.shift();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        const life = 1 - (now - b.t) / LIFE;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        // Duas passadas (halo largo e núcleo fino) no lugar de shadowBlur, que é caro
        ctx.strokeStyle = `rgba(61, 139, 255, ${0.18 * life})`;
        ctx.lineWidth = 6 * life + 2;
        ctx.stroke();
        ctx.strokeStyle = `rgba(78, 240, 220, ${0.6 * life})`;
        ctx.lineWidth = 1 + 2 * life;
        ctx.stroke();
      }
      if (points.length > 1) {
        frame = requestAnimationFrame(draw);
      } else {
        running = false;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (points.length > 40) points.shift();
      if (!running) {
        running = true;
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]" />;
}

/* --------------------------------------------------------------------------
   Status de rede do rodapé: uptime da visita, ping real até o site e conexão
   -------------------------------------------------------------------------- */

export function formatUptime(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

/**
 * - uptime: tempo desde que o visitante abriu a página.
 * - ping: tempo de ida e volta de uma requisição leve ao próprio site, a cada 5 s.
 * - online/offline: conexão do navegador.
 * Tudo para quando a aba fica em segundo plano.
 */
export function useNetworkStats() {
  const [start] = useState(() => Date.now());
  const [uptime, setUptime] = useState(0);
  const [ping, setPing] = useState<number | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(navigator.onLine);
    let clock = 0;
    let pinger = 0;
    let cancelled = false;

    const measure = async () => {
      if (document.hidden || !navigator.onLine) return;
      const t0 = performance.now();
      try {
        await fetch(`/robots.txt?ping=${Date.now()}`, { method: 'HEAD', cache: 'no-store' });
        if (!cancelled) setPing(Math.round(performance.now() - t0));
      } catch {
        if (!cancelled) setPing(null);
      }
    };

    const startTimers = () => {
      window.clearInterval(clock);
      window.clearInterval(pinger);
      setUptime(Math.floor((Date.now() - start) / 1000));
      clock = window.setInterval(() => setUptime(Math.floor((Date.now() - start) / 1000)), 1000);
      measure();
      pinger = window.setInterval(measure, 5000);
    };
    const stopTimers = () => {
      window.clearInterval(clock);
      window.clearInterval(pinger);
    };
    const onVisibility = () => (document.hidden ? stopTimers() : startTimers());
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);

    startTimers();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      cancelled = true;
      stopTimers();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [start]);

  return { online, uptime, ping };
}

export function NetworkStatus({ className = '' }: { className?: string }) {
  const { online, uptime, ping } = useNetworkStats();
  return (
    <div
      className={`inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-mono text-[11px] tabular-nums tracking-wide text-zinc-500 ${className}`}
      aria-label="Status de rede desta visita"
    >
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${online ? 'live-dot bg-[#12cdb7]' : 'bg-red-400'}`}
        />
        <span className={online ? 'text-[#4ef0dc]' : 'text-red-300'}>{online ? 'online' : 'offline'}</span>
      </span>
      <span title="Tempo desde que você abriu a página">
        uptime <span className="text-zinc-300">{formatUptime(uptime)}</span>
      </span>
      <span title="Tempo de resposta do site agora">
        ping <span className="text-zinc-300">{ping === null ? '--' : `${ping} ms`}</span>
      </span>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Cards que acendem sozinhos no celular
   -------------------------------------------------------------------------- */

/**
 * Sem mouse não existe hover, então marca com data-active="true" o card de vidro que
 * está na faixa do meio da tela (o CSS acende a borda e os cantos de mira) e espalha o
 * início da luz que percorre a borda de cada card, para não andarem todas juntas.
 * Acompanha cards que aparecem depois (dados carregados do Supabase).
 */
export function ActiveCardsOnScroll() {
  useEffect(() => {
    const seen = new WeakSet<Element>();
    let index = 0;
    const touch = window.matchMedia('(hover: none)').matches;

    const io = touch
      ? new IntersectionObserver(
          (entries) => {
            for (const e of entries) (e.target as HTMLElement).dataset.active = e.isIntersecting ? 'true' : 'false';
          },
          { rootMargin: '-30% 0px -30% 0px' },
        )
      : null;

    const scan = () => {
      document.querySelectorAll<HTMLElement>('.glass-hover').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        el.style.setProperty('--sweep-delay', `${((index++ * 1.3) % 5.5).toFixed(2)}s`);
        io?.observe(el);
      });
    };

    scan();
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = window.requestAnimationFrame(() => {
        pending = 0;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io?.disconnect();
      if (pending) cancelAnimationFrame(pending);
    };
  }, []);
  return null;
}
