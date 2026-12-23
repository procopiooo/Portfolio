import { motion, useReducedMotion } from 'motion/react';

/**
 * Monograma "MP" vetorial e animado, baseado na logo oficial (M em prata, P em verde-petróleo).
 * As letras se desenham ao abrir a página, depois o conjunto flutua de leve,
 * com um anel de rede girando ao redor e pacotes de dados percorrendo o anel.
 */
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroMonogram({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();

  const draw = (delay: number, duration = 1.1) => ({
    initial: { pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration, delay, ease: EASE_OUT }, opacity: { duration: 0.2, delay } },
  });

  const ringNodes = [0, 72, 144, 216, 288];

  return (
    <motion.div
      className={`relative aspect-square ${className}`}
      animate={reduce ? undefined : { y: [0, -14, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2.4 }}
    >
      {/* Halo atrás do monograma */}
      <div aria-hidden="true" className="absolute inset-[14%] rounded-full bg-[#2ca596]/15 blur-[70px]" />

      <svg viewBox="0 0 600 600" className="relative h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="mp-silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#c9d1d0" />
            <stop offset="100%" stopColor="#8e9896" />
          </linearGradient>
          <linearGradient id="mp-bridge" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#c9d1d0" />
            <stop offset="55%" stopColor="#8fd8cd" />
            <stop offset="100%" stopColor="#52c4b6" />
          </linearGradient>
          <linearGradient id="mp-teal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#52c4b6" />
            <stop offset="55%" stopColor="#2ca596" />
            <stop offset="100%" stopColor="#156d62" />
          </linearGradient>
          <filter id="mp-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Anel de rede girando */}
        <motion.g
          style={{ originX: '300px', originY: '300px' }}
          initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
          animate={{ opacity: 1, scale: 1, rotate: reduce ? 0 : 360 }}
          transition={{
            opacity: { duration: 1.2, delay: 1.4 },
            scale: { duration: 1.4, delay: 1.4, ease: EASE_OUT },
            rotate: { duration: 60, repeat: Infinity, ease: 'linear' },
          }}
        >
          <circle cx="300" cy="300" r="268" fill="none" stroke="rgba(244,247,246,0.10)" strokeWidth="1.5" strokeDasharray="2 10" />
          <circle cx="300" cy="300" r="236" fill="none" stroke="rgba(44,165,150,0.22)" strokeWidth="1" />
          {ringNodes.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 300 + 236 * Math.cos(rad);
            const y = 300 + 236 * Math.sin(rad);
            return (
              <g key={deg}>
                <circle cx={x} cy={y} r="9" fill="rgba(44,165,150,0.25)" />
                <circle cx={x} cy={y} r="3.5" fill="#52c4b6" />
              </g>
            );
          })}
        </motion.g>

        {/* Pacote de dados percorrendo o anel */}
        {!reduce && (
          <motion.circle
            r="4"
            fill="#f4f7f6"
            filter="url(#mp-glow)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 6, repeat: Infinity, delay: 2.6, ease: 'linear' }}
          >
            <animateMotion dur="6s" repeatCount="indefinite" begin="2.6s" path="M 300 64 A 236 236 0 1 1 299.9 64" />
          </motion.circle>
        )}

        {/* Monograma MP */}
        <g transform="translate(100 150)" strokeLinejoin="miter" strokeLinecap="square" fill="none">
          {/* M: haste e diagonal em prata */}
          <motion.path d="M 22 290 L 22 22 L 196 224" stroke="url(#mp-silver)" strokeWidth="34" {...draw(0.5)} />
          {/* Ponte que sobe e vira o topo do P */}
          <motion.path d="M 180 186 L 300 64" stroke="url(#mp-bridge)" strokeWidth="34" strokeLinecap="butt" {...draw(1.2, 0.7)} />
          {/* P em verde-petróleo */}
          <motion.path
            d="M 300 64 L 330 64 A 58 58 0 0 1 330 180 L 270 180 L 270 290"
            stroke="url(#mp-teal)"
            strokeWidth="34"
            {...draw(1.7, 1.1)}
          />
        </g>
      </svg>
    </motion.div>
  );
}
