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
      img: 'w-7 h-7 rounded-lg',
      title: 'text-sm',
      subtitle: 'text-[9px]',
      gap: 'gap-2'
    },
    md: {
      img: 'w-9 h-9 rounded-xl',
      title: 'text-base sm:text-lg',
      subtitle: 'text-[10px]',
      gap: 'gap-2.5'
    },
    lg: {
      img: 'w-12 h-12 rounded-2xl',
      title: 'text-xl sm:text-2xl',
      subtitle: 'text-xs',
      gap: 'gap-3'
    }
  }[size];

  return (
    <div className={`inline-flex items-center ${sizeClasses.gap} select-none ${className}`}>
      {/* Official Emblem Logo */}
      <div className="relative shrink-0">
        {showGlow && (
          <div className="absolute inset-0 bg-cyan-500/30 blur-md rounded-xl pointer-events-none" />
        )}
        <img 
          src="/Logo.png" 
          alt="Mateus Procópio Logo" 
          className={`${sizeClasses.img} object-cover border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)] group-hover:border-cyan-400 transition-colors`}
        />
      </div>

      {/* Full Text Variant */}
      {variant === 'full' && (
        <div className="flex flex-col text-left leading-none">
          <div className={`font-display font-bold ${sizeClasses.title} tracking-wider text-white uppercase`}>
            Mateus <span className="text-cyan-400">Procópio</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className={`font-mono ${sizeClasses.subtitle} font-medium uppercase tracking-widest text-zinc-400`}>
              Tecnologia que conecta
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default Logo;
