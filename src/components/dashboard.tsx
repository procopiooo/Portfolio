import React, { ReactNode, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  FolderKanban,
  GraduationCap,
  Handshake,
  Home,
  Send,
  Terminal,
  User,
} from 'lucide-react';
import { GlitchOnView, HudCorners, formatUptime, useNetworkStats } from './futuristic';

/**
 * Layout "painel de controle" (dez/2026): barra de status no topo, dock de navegação no
 * celular, seções em janelas de terminal e o início como um painel de módulos.
 */

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type NavItem = { id: string; label: string; path: string };

/* --------------------------------------------------------------------------
   Seção ativa (para destacar a aba/ícone certo enquanto rola)
   -------------------------------------------------------------------------- */

export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState('hero');
  const key = ids.join(',');
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/* --------------------------------------------------------------------------
   Relógio do topo (horário de Goioerê)
   -------------------------------------------------------------------------- */

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);
  return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
}

/* --------------------------------------------------------------------------
   Monograma em formato de tag: <MP/>
   -------------------------------------------------------------------------- */

/** O monograma da identidade visual em texto: sinais de tag em ciano e as iniciais em branco. */
export function MonogramTag({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`font-display font-bold tracking-tight ${className}`}>
      <span className="text-[#00f0ff] drop-shadow-[0_0_8px_rgba(0,240,255,0.6)]">&lt;</span>
      <span className="text-[#ffffff]">MP</span>
      <span className="text-[#6366f1] drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]">/&gt;</span>
    </span>
  );
}

/* --------------------------------------------------------------------------
   Barra de status fixa no topo
   -------------------------------------------------------------------------- */

export function StatusBar({
  items,
  active,
  onNavigate,
  whatsappUrl,
}: {
  items: NavItem[];
  active: string;
  onNavigate: (e: React.MouseEvent, id: string) => void;
  whatsappUrl: string;
}) {
  const time = useClock();
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1, ease: EASE_OUT }}
      className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#060b13]/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 sm:h-16 w-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#hero"
          onClick={(e) => onNavigate(e, 'hero')}
          className="group inline-flex min-h-11 items-center gap-2.5 [perspective:600px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00f0ff]"
        >
          <MonogramTag className="text-sm sm:text-base" />
          <span className="inline-block origin-center font-sans text-sm sm:text-base font-semibold tracking-tight text-[#ffffff] transition-transform duration-300 ease-in-out [transform-style:preserve-3d] group-hover:[transform:rotateX(360deg)]">
            Mateus Procópio
          </span>
        </a>

        {/* Abas de navegação (computador) */}
        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-1">
          {items.map((item) => {
            const on = active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => onNavigate(e, item.id)}
                aria-current={on ? 'true' : undefined}
                className={`relative rounded-md px-3 py-2 font-mono text-xs transition-colors ${
                  on ? 'text-[#5cf6ff]' : 'text-zinc-400 hover:text-[#ffffff]'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="nav-active"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md border border-[#00f0ff]/40 bg-[#00f0ff]/10"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{item.path}</span>
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-2 font-mono text-[11px] tabular-nums text-zinc-500">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#00f0ff]" aria-hidden="true" />
            <span>GOIOERÊ {time}</span>
          </span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Entrar em contato via WhatsApp"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#00f0ff]/40 bg-[#00f0ff]/10 px-4 py-2 text-xs sm:text-sm font-medium text-[#ffffff] transition-[border-color,background-color,transform] duration-200 hover:border-[#5cf6ff] hover:bg-[#00f0ff]/20 active:scale-[0.98]"
          >
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#5cf6ff]" aria-hidden="true" />
            <span>Meu WhatsApp</span>
          </a>
        </div>
      </div>
    </motion.header>
  );
}

/* --------------------------------------------------------------------------
   Dock de navegação no celular (fixo embaixo, ao alcance do polegar)
   -------------------------------------------------------------------------- */

const DOCK_ICONS: Record<string, typeof Home> = {
  hero: Home,
  sobre: User,
  experiencia: Activity,
  formacao: GraduationCap,
  projetos: FolderKanban,
  clientes: Handshake,
  contato: Send,
};

export function MobileDock({
  items,
  active,
  onNavigate,
}: {
  items: NavItem[];
  active: string;
  onNavigate: (e: React.MouseEvent, id: string) => void;
}) {
  // No celular cabem 6 atalhos com folga: início + as seções principais
  const dock = [{ id: 'hero', label: 'Início', path: '~' }, ...items.filter((i) => i.id !== 'formacao')].slice(0, 6);
  return (
    <motion.nav
      aria-label="Navegação rápida"
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.6, ease: EASE_OUT }}
      className="lg:hidden fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 rounded-2xl border border-white/10 bg-[#0a0e15]/90 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
    >
      <ul className="m-0 grid list-none p-1" style={{ gridTemplateColumns: `repeat(${dock.length}, minmax(0, 1fr))` }}>
        {dock.map((item) => {
          const Icon = DOCK_ICONS[item.id] ?? Home;
          const on = active === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => onNavigate(e, item.id)}
                aria-current={on ? 'true' : undefined}
                className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors ${
                  on ? 'text-[#5cf6ff]' : 'text-zinc-400'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="dock-active"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-[#00f0ff]/12 border border-[#00f0ff]/30"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon size={18} aria-hidden="true" className="relative" />
                <span className="relative truncate max-w-full">{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}

/* --------------------------------------------------------------------------
   Janela de terminal: moldura de cada seção
   -------------------------------------------------------------------------- */

/**
 * Seção em forma de janela: barra de título com o caminho (ex.: ~/sobre.md), um status à
 * direita e o conteúdo. Ao entrar na tela, a janela "abre" de cima para baixo.
 * `flush`: só a barra de título fica emoldurada e o conteúdo segue livre embaixo
 * (usado em Projetos, para os cards empilhados continuarem grudando na rolagem).
 */
export function Window({
  id,
  path,
  status = 'ativo',
  title,
  description,
  children,
  flush = false,
  wide = false,
}: {
  id: string;
  path: string;
  status?: string;
  title: string;
  description?: string;
  children: ReactNode;
  flush?: boolean;
  wide?: boolean;
}) {
  const reduce = useReducedMotion();
  const header = (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 sm:px-6 py-3 font-mono text-[11px] sm:text-xs">
        <span className="flex min-w-0 items-center gap-2.5 text-zinc-400">
          <Terminal size={14} aria-hidden="true" className="shrink-0 text-[#00f0ff] drop-shadow-[0_0_6px_rgba(0,240,255,0.7)]" />
          <span className="truncate">
            <span className="text-code">mateus@portfolio</span>
            <span className="text-zinc-600">:</span>
            <span className="text-zinc-300">{path}</span>
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-zinc-500">
          <span aria-hidden="true" className="live-dot h-1.5 w-1.5 rounded-full bg-[#10b981]" />
          {status}
        </span>
      </div>
      <div className="px-5 sm:px-8 lg:px-10 pt-7 sm:pt-9">
        <GlitchOnView>
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#ffffff] text-balance">
            <span aria-hidden="true" className="mr-2 font-mono text-[0.55em] align-middle text-[#00f0ff]">&gt;</span>
            {title}
          </h2>
        </GlitchOnView>
        {description && (
          <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-400 text-pretty">{description}</p>
        )}
      </div>
    </>
  );

  return (
    <section
      id={id}
      className={`relative mx-auto w-full box-border px-3 sm:px-6 lg:px-8 py-6 sm:py-10 ${wide ? 'max-w-[1600px]' : 'max-w-[1400px]'}`}
    >
      <motion.div
        initial={{ clipPath: reduce ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', opacity: reduce ? 1 : 0.4 }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
        className={
          flush
            ? 'glass group relative rounded-2xl sm:rounded-3xl pb-6 sm:pb-8'
            : 'glass glass-hover group relative rounded-2xl sm:rounded-3xl pb-7 sm:pb-10'
        }
      >
        <HudCorners />
        {header}
        {!flush && <div className="px-5 sm:px-8 lg:px-10 pt-8 sm:pt-10">{children}</div>}
      </motion.div>
      {flush && <div className="pt-6 sm:pt-10">{children}</div>}
    </section>
  );
}

/* --------------------------------------------------------------------------
   Módulos do painel inicial
   -------------------------------------------------------------------------- */

/** Um módulo pequeno do painel: rótulo em mono e o valor embaixo. */
export function StatModule({
  label,
  children,
  delay = 0,
  className = '',
}: {
  label: string;
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
      className={`glass glass-hover group relative rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 ${className}`}
    >
      <HudCorners />
      <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-zinc-500">{label}</p>
      <div className="mt-1.5 font-mono text-sm sm:text-base tabular-nums text-[#ffffff]">{children}</div>
    </motion.div>
  );
}

/** Troca a tecnologia mostrada a cada poucos segundos. */
export function StackTicker({ items }: { items: string[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce || items.length < 2) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % items.length), 2200);
    return () => window.clearInterval(t);
  }, [reduce, items.length]);
  return (
    <span className="relative inline-flex h-[1.4em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={items[i]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="inline-block text-[#5cf6ff]"
        >
          {items[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Ping e uptime ao vivo para o módulo de rede do painel. */
export function NetworkModuleValue() {
  const { online, uptime, ping } = useNetworkStats();
  return (
    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
      <span className={online ? 'text-[#5cf6ff]' : 'text-red-300'}>{ping === null ? '-- ms' : `${ping} ms`}</span>
      <span className="text-xs text-zinc-500">up {formatUptime(uptime)}</span>
    </span>
  );
}
