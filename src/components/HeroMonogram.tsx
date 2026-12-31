import { motion, useReducedMotion } from 'motion/react';

/**
 * Monograma <MP/> vetorial e animado, no formato de tag da identidade visual (dez/2026):
 * os sinais < /> em ciano e violeta e as letras MP em branco.
 * As letras se desenham ao abrir a página, depois o conjunto flutua de leve,
 * com um anel de rede girando ao redor e pacotes de dados percorrendo o anel.
 */
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Contorno do M: hastes com topo reto, traço uniforme de 46 e vale no centro. */
const M_SHAPE =
  'M 3 323 L 3 7 L 60 7 L 163 150 L 266 7 L 323 7 L 323 323 L 277 323 L 277 70.5 L 163 228.8 L 49 70.5 L 49 323 Z';

export function HeroMonogram({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();

  const draw = (delay: number, duration = 1.1) => ({
    initial: { pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration, delay, ease: EASE_OUT }, opacity: { duration: 0.2, delay } },
  });

  const ringNodes = [-30, 90, 210];

  return (
    <motion.div
      className={`relative aspect-square ${className}`}
      animate={reduce ? undefined : { y: [0, -14, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2.4 }}
    >
      {/* Halo atrás do monograma */}
      <div aria-hidden="true" className="absolute inset-[14%] rounded-full bg-[#00f0ff]/15 blur-[70px]" />

      <svg viewBox="0 0 600 600" className="relative h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          {/* Letras em branco puro com um leve reflexo ciano no P, como no guia da marca */}
          <linearGradient id="mp-grad" gradientUnits="userSpaceOnUse" x1="3" y1="60" x2="450" y2="260">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#f1fbff" />
            <stop offset="100%" stopColor="#b8f9ff" />
          </linearGradient>
          {/* Sinais de tag < /> em ciano, passando para violeta */}
          <linearGradient id="mp-tag" gradientUnits="userSpaceOnUse" x1="100" y1="230" x2="540" y2="370">
            <stop offset="0%" stopColor="#00f0ff" />
            <stop offset="100%" stopColor="#6366f1" />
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
          <circle cx="300" cy="300" r="250" fill="none" stroke="rgba(0, 240, 255,0.22)" strokeWidth="1" />
          {ringNodes.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 300 + 250 * Math.cos(rad);
            const y = 300 + 250 * Math.sin(rad);
            return (
              <g key={deg}>
                <circle cx={x} cy={y} r="7" fill="rgba(0, 240, 255,0.22)" />
                <circle cx={x} cy={y} r="3" fill="#5cf6ff" />
              </g>
            );
          })}
        </motion.g>

        {/* Pacote de dados percorrendo o anel */}
        {!reduce && (
          <motion.circle
            r="4"
            fill="#ffffff"
            filter="url(#mp-glow)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 6, repeat: Infinity, delay: 2.6, ease: 'linear' }}
          >
            <animateMotion dur="6s" repeatCount="indefinite" begin="2.6s" path="M 300 50 A 250 250 0 1 1 299.9 50" />
          </motion.circle>
        )}

        {/* Sinais da tag <MP/>, que se desenham primeiro */}
        <g fill="none" stroke="url(#mp-tag)" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" filter="url(#mp-glow)">
          <motion.path d="M 150 240 L 106 300 L 150 360" {...draw(0.2, 0.8)} />
          <motion.path d="M 446 372 L 472 228" {...draw(1.9, 0.5)} />
          <motion.path d="M 500 240 L 544 300 L 500 360" {...draw(2.1, 0.8)} />
        </g>

        {/* Monograma MP: M geométrico cuja perna direita é também a haste do P */}
        <g transform="translate(178 215) scale(0.54)">
          {/* Contorno do M se desenhando... */}
          <motion.path
            d={M_SHAPE}
            fill="none"
            stroke="url(#mp-grad)"
            strokeWidth="2"
            strokeLinejoin="miter"
            {...draw(0.4, 1.3)}
          />
          {/* ...e o preenchimento entrando logo depois */}
          <motion.path
            d={M_SHAPE}
            fill="url(#mp-grad)"
            initial={{ opacity: reduce ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: reduce ? 0 : 1.3, ease: EASE_OUT }}
          />
          {/* Barriga do P saindo do topo da perna direita */}
          <motion.path
            d="M 300 30 L 340 30 A 86 86 0 0 1 340 202 L 300 202"
            fill="none"
            stroke="url(#mp-grad)"
            strokeWidth="46"
            strokeLinecap="butt"
            strokeLinejoin="miter"
            {...draw(1.5, 1.1)}
          />
        </g>
      </svg>
    </motion.div>
  );
}
