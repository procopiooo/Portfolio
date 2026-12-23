import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Plus } from 'lucide-react';
import type { Client } from '../types/portfolio';

/**
 * Caminho em "S" (serpentina) com um ponto para cada cliente.
 *
 * Os clientes seguem a ordem de cadastro: cada cliente novo vira o próximo ponto
 * no fim do caminho. A linha se desenha conforme a rolagem e cada ponto acende
 * quando a linha chega nele. Com prefers-reduced-motion, tudo aparece direto.
 */

type Point = { x: number; y: number; fraction: number };

function useContainerWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const update = () => setWidth(el.getBoundingClientRect().width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function buildLayout(count: number, width: number) {
  const maxCols = width < 640 ? 2 : width < 1024 ? 3 : 4;
  // Com poucos clientes, espalha os pontos pela largura toda em vez de deixá-los à esquerda
  const cols = Math.max(1, Math.min(maxCols, count));
  const rowH = width < 640 ? 190 : 230;
  const margin = Math.min(Math.max(width * 0.12, 48), 120);
  const bulge = margin * 0.85; // quanto a curva do "S" avança para fora dos pontos
  const rows = Math.max(1, Math.ceil(count / cols));
  const height = rows * rowH;
  const step = cols > 1 ? (width - 2 * margin) / (cols - 1) : 0;

  // Comprimentos aproximados para saber em que fração do caminho cada ponto está
  const turnLen = Math.PI * Math.sqrt((bulge * bulge + (rowH / 2) * (rowH / 2)) / 2);

  const points: Point[] = [];
  let d = '';
  let traveled = 0;
  const lengths: number[] = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const colInRow = i % cols;
    const leftToRight = row % 2 === 0;
    const x = cols === 1 ? width / 2 : leftToRight ? margin + colInRow * step : width - margin - colInRow * step;
    const y = rowH / 2 + row * rowH;

    if (i === 0) {
      d = `M ${x} ${y}`;
    } else if (colInRow === 0) {
      // Curva para descer de linha (a dobra do "S")
      const prevY = y - rowH;
      const side = leftToRight ? -1 : 1; // a curva sai pelo lado onde a linha anterior terminou
      const cx = x + side * bulge * 1.33;
      d += ` C ${cx} ${prevY} ${cx} ${y} ${x} ${y}`;
      traveled += turnLen;
    } else {
      d += ` L ${x} ${y}`;
      traveled += step;
    }
    lengths.push(traveled);
    points.push({ x, y, fraction: 0 });
  }

  const total = traveled || 1;
  points.forEach((p, i) => {
    p.fraction = count > 1 ? lengths[i] / total : 0;
  });

  return { d, points, height };
}

export function ClientsPath({ clients }: { clients: Client[] }) {
  const reduce = useReducedMotion();
  const [wrapRef, width] = useContainerWidth<HTMLDivElement>();
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ['start 80%', 'end 65%'] });
  const pathLength = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]);

  // O último ponto do caminho é sempre um convite: "Sua empresa aqui"
  const total = clients.length + 1;
  const layout = useMemo(() => (width > 0 ? buildLayout(total, width) : null), [total, width]);

  return (
    <div
      ref={wrapRef}
      className="relative w-full"
      style={{ height: layout ? layout.height : 240 }}
    >
      {layout && (
        <>
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${width} ${layout.height}`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="clients-path-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#52c4b6" />
                <stop offset="60%" stopColor="#2ca596" />
                <stop offset="100%" stopColor="#156d62" />
              </linearGradient>
            </defs>
            {/* Trilho apagado */}
            <path d={layout.d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={2} strokeDasharray="4 8" strokeLinecap="round" />
            {/* Linha que se desenha com a rolagem */}
            <motion.path
              d={layout.d}
              fill="none"
              stroke="url(#clients-path-gradient)"
              strokeWidth={2.5}
              strokeLinecap="round"
              style={{ pathLength }}
            />
          </svg>

          <ul className="absolute inset-0 m-0 list-none p-0">
            {clients.map((client, i) => (
              <ClientNode
                key={client.id}
                client={client}
                point={layout.points[i]}
                progress={pathLength}
              />
            ))}
            <InviteNode point={layout.points[clients.length]} progress={pathLength} />
          </ul>
        </>
      )}
    </div>
  );
}

function ClientNode({ client, point, progress }: { client: Client; point: Point; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const start = Math.max(0, point.fraction - 0.06);
  const end = Math.min(1, point.fraction + 0.02);
  const opacity = useTransform(progress, [start, end], [reduce ? 1 : 0.15, 1]);
  const scale = useTransform(progress, [start, end], [reduce ? 1 : 0.7, 1]);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => setLogoFailed(false), [client.logo]);

  const initials = client.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <motion.li
      style={{ left: point.x, top: point.y, opacity, scale }}
      className="group absolute -translate-x-1/2 -translate-y-1/2 flex w-28 sm:w-36 flex-col items-center gap-2.5 text-center"
    >
      <span className="glass relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-2xl transition-[border-color,transform] duration-300 group-hover:-translate-y-1 group-hover:border-[#2ca596]/50">
        <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(44,165,150,0.18),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {client.logo && !logoFailed ? (
          <img
            src={client.logo}
            alt={`Logo de ${client.name}`}
            width={96}
            height={96}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="relative h-full w-full object-contain p-3 sm:p-4"
          />
        ) : (
          <span className="relative font-display text-xl sm:text-2xl font-bold text-[#52c4b6]">{initials}</span>
        )}
      </span>
      <span className="font-sans text-xs sm:text-sm font-semibold text-zinc-300 leading-snug text-balance line-clamp-2 transition-colors duration-300 group-hover:text-[#f4f7f6]">
        {client.name}
      </span>
    </motion.li>
  );
}

/** Ponto final do caminho: convida o visitante a ser o próximo cliente. */
function InviteNode({ point, progress }: { point: Point; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const start = Math.max(0, point.fraction - 0.06);
  const end = Math.min(1, point.fraction + 0.02);
  const opacity = useTransform(progress, [start, end], [reduce ? 1 : 0.15, 1]);
  const scale = useTransform(progress, [start, end], [reduce ? 1 : 0.7, 1]);

  const goToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.li
      style={{ left: point.x, top: point.y, opacity, scale }}
      className="absolute -translate-x-1/2 -translate-y-1/2 flex w-28 sm:w-36 flex-col items-center text-center"
    >
      <a
        href="#contato"
        onClick={goToContact}
        className="group flex flex-col items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2ca596] rounded-2xl"
      >
        <span className="relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl border-2 border-dashed border-[#2ca596]/50 bg-[#2ca596]/[0.04] text-[#52c4b6] transition-[border-color,background-color,transform] duration-300 group-hover:-translate-y-1 group-hover:border-[#52c4b6] group-hover:bg-[#2ca596]/10">
          <span aria-hidden="true" className="live-dot absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#2ca596]" />
          <Plus size={26} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-90" />
        </span>
        <span className="font-sans text-xs sm:text-sm font-semibold text-[#52c4b6] leading-snug text-balance">
          Sua empresa aqui
        </span>
      </a>
    </motion.li>
  );
}
