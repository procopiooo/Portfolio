import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, MotionValue, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Plus } from 'lucide-react';
import type { Client } from '../types/portfolio';

/**
 * Caminho em "S" que desce pela página com um ponto para cada cliente.
 *
 * Os clientes seguem a ordem de cadastro, alternando esquerda e direita.
 * A linha vai sendo desenhada para baixo conforme a rolagem, com um ponto de luz
 * na ponta, e cada empresa aparece quando a linha chega nela, com o nome ao lado do logo. O último ponto é
 * sempre o convite "Sua empresa aqui". Com prefers-reduced-motion, tudo aparece direto.
 */

/** De que lado do S o ponto fica; o nome vai sempre para dentro, em direção ao centro. */
type Side = 'left' | 'right' | 'center';
type Point = { x: number; y: number; fraction: number; side: Side };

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
  const isMobile = width < 640;
  const rowH = isMobile ? 200 : 250;
  const leadIn = rowH * 0.55; // trecho inicial, do topo até o primeiro ponto
  // Pontos alternando entre os dois lados; no celular ficam mais perto das bordas
  const leftX = width * (isMobile ? 0.24 : 0.3);
  const rightX = width * (isMobile ? 0.76 : 0.7);
  const startX = width / 2;

  const points: Point[] = [];
  let d = `M ${startX} 0`;
  let prevX = startX;
  let prevY = 0;

  for (let i = 0; i < count; i++) {
    const side: Side = count === 1 ? 'center' : i % 2 === 0 ? 'left' : 'right';
    const x = side === 'center' ? width / 2 : side === 'left' ? leftX : rightX;
    const y = leadIn + i * rowH;
    // Curva suave em "S" entre o ponto anterior e este
    const dy = y - prevY;
    d += ` C ${prevX} ${prevY + dy * 0.85} ${x} ${y - dy * 0.85} ${x} ${y}`;
    points.push({ x, y, fraction: 0, side });
    prevX = x;
    prevY = y;
  }

  // Fração exata do caminho em que a linha chega em cada ponto (medida num <path> fora da tela)
  const measure = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  measure.setAttribute('d', d);
  const total = measure.getTotalLength() || 1;
  const prefixes = d.split(' C ');
  points.forEach((p, i) => {
    measure.setAttribute('d', prefixes.slice(0, i + 2).join(' C '));
    p.fraction = measure.getTotalLength() / total;
  });

  const height = leadIn + (count - 1) * rowH + rowH * 0.6;
  return { d, points, height };
}

export function ClientsPath({ clients }: { clients: Client[] }) {
  const reduce = useReducedMotion();
  const [wrapRef, width] = useContainerWidth<HTMLDivElement>();
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ['start 75%', 'end 70%'] });
  const pathLength = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0, 1]);
  const pathRef = useRef<SVGPathElement>(null);
  const headX = useMotionValue(-100);
  const headY = useMotionValue(-100);

  // O último ponto do caminho é sempre um convite: "Sua empresa aqui"
  const total = clients.length + 1;
  const layout = useMemo(() => (width > 0 ? buildLayout(total, width) : null), [total, width]);

  // Ponto de luz que acompanha a ponta da linha enquanto ela é desenhada
  const moveHead = (v: number) => {
    const path = pathRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    const pt = path.getPointAtLength(Math.max(0, Math.min(1, v)) * len);
    headX.set(pt.x);
    headY.set(pt.y);
  };
  useMotionValueEvent(pathLength, 'change', moveHead);
  useEffect(() => {
    moveHead(pathLength.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);
  const headOpacity = useTransform(pathLength, [0, 0.02, 0.97, 1], [0, 1, 1, 0]);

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
              <linearGradient id="clients-path-gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={layout.height}>
                <stop offset="0%" stopColor="#4ef0dc" />
                <stop offset="60%" stopColor="#12cdb7" />
                <stop offset="100%" stopColor="#087a70" />
              </linearGradient>
              <filter id="clients-head-glow" x="-200%" y="-200%" width="500%" height="500%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>
            {/* Trilho apagado mostrando o caminho todo */}
            <path ref={pathRef} d={layout.d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={2} strokeDasharray="4 8" strokeLinecap="round" />
            {/* Linha que se desenha com a rolagem */}
            <motion.path
              d={layout.d}
              fill="none"
              stroke="url(#clients-path-gradient)"
              strokeWidth={3}
              strokeLinecap="round"
              style={{ pathLength }}
            />
            {/* Ponta luminosa */}
            {!reduce && (
              <motion.g style={{ x: headX, y: headY, opacity: headOpacity }}>
                <circle r="10" fill="#12cdb7" opacity="0.5" filter="url(#clients-head-glow)" />
                <circle r="4" fill="#f4f7f6" />
              </motion.g>
            )}
          </svg>

          <ul className="absolute inset-0 m-0 list-none p-0">
            {clients.map((client, i) => (
              <ClientNode
                key={client.id}
                client={client}
                point={layout.points[i]}
                width={width}
                progress={pathLength}
              />
            ))}
            <InviteNode point={layout.points[clients.length]} width={width} progress={pathLength} />
          </ul>
        </>
      )}
    </div>
  );
}

/**
 * Posição de um ponto: o logo fica centrado no caminho e o nome vai ao lado, para dentro
 * do S. No ponto da esquerda o nome fica à direita do logo, e no da direita, à esquerda.
 * Com um único ponto (centro), o nome fica embaixo.
 */
function placement(point: Point, width: number) {
  if (point.side === 'right') {
    return {
      style: { right: width - point.x, top: point.y },
      direction: 'flex-row-reverse',
      className: '-translate-y-1/2 translate-x-10 sm:translate-x-12 flex-row-reverse text-right',
    };
  }
  if (point.side === 'left') {
    return {
      style: { left: point.x, top: point.y },
      direction: 'flex-row',
      className: '-translate-y-1/2 -translate-x-10 sm:-translate-x-12 flex-row text-left',
    };
  }
  return {
    style: { left: point.x, top: point.y },
    direction: 'flex-col',
    className: '-translate-x-1/2 -translate-y-1/2 flex-col text-center',
  };
}

function ClientNode({ client, point, width, progress }: { client: Client; point: Point; width: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const start = Math.max(0, point.fraction - 0.06);
  const end = Math.min(1, point.fraction + 0.02);
  const opacity = useTransform(progress, [start, end], [reduce ? 1 : 0.15, 1]);
  const scale = useTransform(progress, [start, end], [reduce ? 1 : 0.7, 1]);
  const [logoFailed, setLogoFailed] = useState(false);
  const place = placement(point, width);

  useEffect(() => setLogoFailed(false), [client.logo]);

  const initials = client.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <motion.li
      style={{ ...place.style, opacity, scale }}
      className={`group absolute flex items-center gap-3 sm:gap-4 ${place.className}`}
    >
      <span className="glass glass-hover relative flex shrink-0 h-20 w-20 sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-2xl transition-[border-color,transform] duration-300 group-hover:-translate-y-1 group-hover:border-[#12cdb7]/50">
        <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(18,205,183,0.18),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {client.logo && !logoFailed ? (
          <img
            src={client.logo}
            alt={`Logo de ${client.name}`}
            width={192}
            height={192}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="absolute inset-0 h-full w-full object-contain bg-white"
          />
        ) : (
          <span className="relative font-display text-xl sm:text-2xl font-bold text-[#4ef0dc]">{initials}</span>
        )}
      </span>
      <span className="max-w-[8.5rem] sm:max-w-[14rem] font-sans text-sm sm:text-base font-semibold text-zinc-300 leading-snug text-balance line-clamp-2 transition-colors duration-300 group-hover:text-[#f4f7f6]">
        {client.name}
      </span>
    </motion.li>
  );
}

/** Ponto final do caminho: convida o visitante a ser o próximo cliente. */
function InviteNode({ point, width, progress }: { point: Point; width: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const start = Math.max(0, point.fraction - 0.06);
  const end = Math.min(1, point.fraction + 0.02);
  const opacity = useTransform(progress, [start, end], [reduce ? 1 : 0.15, 1]);
  const scale = useTransform(progress, [start, end], [reduce ? 1 : 0.7, 1]);

  const place = placement(point, width);

  const goToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.li
      style={{ ...place.style, opacity, scale }}
      className={`absolute flex ${place.className}`}
    >
      <a
        href="#contato"
        onClick={goToContact}
        className={`group flex items-center gap-3 sm:gap-4 ${place.direction} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#12cdb7] rounded-2xl`}
      >
        <span className="relative flex shrink-0 h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl border-2 border-dashed border-[#12cdb7]/50 bg-[#12cdb7]/[0.04] text-[#4ef0dc] transition-[border-color,background-color,transform] duration-300 group-hover:-translate-y-1 group-hover:border-[#4ef0dc] group-hover:bg-[#12cdb7]/10">
          <span aria-hidden="true" className="live-dot absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#12cdb7]" />
          <Plus size={26} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-90" />
        </span>
        <span className="max-w-[8.5rem] sm:max-w-[14rem] font-sans text-sm sm:text-base font-semibold text-[#4ef0dc] leading-snug text-balance">
          Sua empresa aqui
        </span>
      </a>
    </motion.li>
  );
}
