import React from 'react';

interface LogoProps {
  variant?: 'icon' | 'full';
  size?: 'sm' | 'md' | 'lg';
  showGlow?: boolean;
  className?: string;
}

export function Logo({
  variant = 'full',
  size = 'md',
  showGlow = false,
  className = ''
}: LogoProps) {
  const sizeClasses = {
    sm: {
      box: 'w-7 h-7 text-xs',
      text: 'text-sm',
      subtext: 'text-[9px]',
      gap: 'gap-2'
    },
    md: {
      box: 'w-9 h-9 text-sm',
      text: 'text-base sm:text-lg',
      subtext: 'text-[10px]',
      gap: 'gap-2.5'
    },
    lg: {
      box: 'w-12 h-12 text-base',
      text: 'text-xl sm:text-2xl',
      subtext: 'text-xs',
      gap: 'gap-3'
    }
  }[size];

  return (
    <div className={`inline-flex items-center ${sizeClasses.gap} select-none ${className}`}>
      {/* Icon Badge */}
      <div className="relative">
        {showGlow && (
          <div className="absolute inset-0 bg-cyan-500/30 blur-md rounded-xl pointer-events-none" />
        )}
        <div className={`relative ${sizeClasses.box} rounded-xl bg-gradient-to-br from-zinc-900 to-zinc-950 border border-cyan-500/40 flex items-center justify-center font-display font-black text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)] group-hover:border-cyan-400 transition-colors`}>
          <span>MP</span>
          <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
        </div>
      </div>

      {/* Full Text Variant */}
      {variant === 'full' && (
        <div className="flex flex-col text-left leading-none">
          <div className={`font-display font-bold ${sizeClasses.text} tracking-wider text-white uppercase`}>
            Procópio<span className="text-cyan-400">.</span>dev
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`font-mono ${sizeClasses.subtext} font-semibold uppercase tracking-widest text-zinc-400`}>
              Infra & Software
            </span>
            <span className="w-1 h-1 rounded-full bg-cyan-500/80" />
            <span className={`font-mono ${sizeClasses.subtext} font-bold text-cyan-400 tracking-wider`}>
              PRO
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default Logo;
