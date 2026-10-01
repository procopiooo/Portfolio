import React from 'react';
import { motion } from 'motion/react';

export interface LogoProps {
  variant?: 'full' | 'compact' | 'icon' | 'stacked';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showGlow?: boolean;
  className?: string;
  onClick?: (e?: React.MouseEvent<HTMLElement>) => void;
}

export function Logo({
  variant = 'full',
  size = 'md',
  showGlow = true,
  className = '',
  onClick
}: LogoProps) {
  // Sizing definitions tuned for balance & legibility
  const dimensions = {
    xs: {
      iconW: 24,
      iconH: 17,
      text: 'text-sm tracking-[0.2em]',
      sub: 'text-[8px] tracking-[0.28em]',
      gap: 'gap-2'
    },
    sm: {
      iconW: 32,
      iconH: 23,
      text: 'text-base sm:text-lg tracking-[0.2em]',
      sub: 'text-[9px] tracking-[0.3em]',
      gap: 'gap-2.5'
    },
    md: {
      iconW: 44,
      iconH: 31,
      text: 'text-xl sm:text-2xl tracking-[0.22em]',
      sub: 'text-[10px] tracking-[0.34em]',
      gap: 'gap-3'
    },
    lg: {
      iconW: 64,
      iconH: 46,
      text: 'text-2xl sm:text-3xl tracking-[0.24em]',
      sub: 'text-xs tracking-[0.36em]',
      gap: 'gap-4'
    },
    xl: {
      iconW: 104,
      iconH: 74,
      text: 'text-4xl sm:text-5xl tracking-[0.26em]',
      sub: 'text-sm tracking-[0.38em]',
      gap: 'gap-5'
    }
  }[size];

  // If stacked variant is requested (as in the original Procopiologo.png layout)
  if (variant === 'stacked') {
    return (
      <div
        onClick={onClick}
        className={`inline-flex flex-col items-center justify-center text-center select-none group relative ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        {/* Ambient Halo behind stacked logo */}
        {showGlow && (
          <div
            className="absolute -inset-4 bg-gradient-to-b from-cyan-500/20 via-blue-600/15 to-purple-600/10 blur-2xl rounded-3xl opacity-70 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10"
          />
        )}

        <motion.div
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 350, damping: 22 }}
          className="relative flex flex-col items-center"
        >
          {/* Authentic Procópio Circuit Emblem */}
          <div className="relative p-2 rounded-2xl bg-zinc-950/60 border border-zinc-800/80 shadow-[0_0_25px_rgba(0,229,255,0.15)] group-hover:border-cyan-500/40 group-hover:shadow-[0_0_35px_rgba(0,229,255,0.3)] transition-all duration-300">
            <img
              src="/procopio-clean-icon.png"
              alt="Procópio Circuit Emblem"
              style={{ width: dimensions.iconW * 1.5, height: 'auto' }}
              className="object-contain filter drop-shadow-[0_0_8px_rgba(255,255,255,0.35)] transition-all duration-300 group-hover:brightness-110"
              loading="eager"
            />
          </div>

          {/* Authentic Brand Typography */}
          <div className="mt-3 flex flex-col items-center">
            <h1
              className={`font-display font-black uppercase text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-100 to-zinc-300 group-hover:to-cyan-200 transition-all ${dimensions.text}`}
            >
              PROCÓPIO
            </h1>
            <span
              className={`font-mono font-medium uppercase text-zinc-400 group-hover:text-cyan-300 transition-colors mt-0.5 ${dimensions.sub}`}
            >
              TECNOLOGIAS
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center select-none group relative ${dimensions.gap} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Ambient Neon Bloom Behind Icon */}
      {showGlow && (
        <div
          className="absolute -inset-2 bg-gradient-to-r from-cyan-500/25 via-blue-500/20 to-purple-500/15 blur-xl rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10"
        />
      )}

      {/* The Authentic Procópio Circuit Emblem */}
      <motion.div
        whileHover={{ scale: 1.06, rotate: 0.5 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        className="relative shrink-0 flex items-center justify-center"
      >
        <div className="relative flex items-center justify-center p-1 sm:p-1.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 shadow-[0_0_15px_rgba(0,229,255,0.12)] group-hover:border-cyan-500/40 group-hover:shadow-[0_0_20px_rgba(0,229,255,0.25)] transition-all duration-300">
          <img
            src="/procopio-clean-icon.png"
            alt="Procópio Tecnologias Emblem"
            style={{ width: dimensions.iconW, height: 'auto' }}
            className="object-contain filter drop-shadow-[0_0_6px_rgba(255,255,255,0.25)] transition-all duration-300 group-hover:brightness-110"
            loading="eager"
          />
        </div>
      </motion.div>

      {/* Brand Typography */}
      {variant !== 'icon' && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-display font-black uppercase text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-100 to-zinc-300 group-hover:to-cyan-200 transition-all ${dimensions.text}`}
            >
              PROCÓPIO
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.9)] animate-pulse" />
          </div>

          {variant === 'full' && (
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`font-mono font-semibold uppercase text-zinc-400 group-hover:text-cyan-300/90 transition-colors ${dimensions.sub}`}
              >
                TECNOLOGIAS
              </span>
              <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8px] font-mono font-bold uppercase tracking-wider bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                PRO
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
