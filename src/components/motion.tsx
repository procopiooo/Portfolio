import { ReactNode, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/**
 * Primitivas de animação reutilizáveis do portfólio.
 *
 * Todas respeitam `prefers-reduced-motion`: com a preferência ligada,
 * os elementos aparecem direto, sem deslocamento, giro ou parallax.
 */

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** True apenas em dispositivos com mouse de precisão (desktop). */
export function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

/** Surge suavemente (fade + leve subida) quando entra na tela. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: reduce ? 0.2 : 0.8, delay: reduce ? 0 : delay, ease: EASE_OUT }}
    >
      {children}
    </Comp>
  );
}

/**
 * Revela um título palavra por palavra, cada uma subindo de dentro de uma máscara.
 * O texto completo continua acessível para leitores de tela via aria-label.
 */
export function SplitHeading({
  text,
  as = "h2",
  className = "",
  delay = 0,
  stagger = 0.06,
  animateOnMount = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
  delay?: number;
  stagger?: number;
  animateOnMount?: boolean;
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  const words = text.split(" ");

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: reduce ? 0 : stagger, delayChildren: reduce ? 0 : delay } },
  };
  const word = {
    hidden: { y: reduce ? "0%" : "110%", opacity: reduce ? 0 : 1 },
    visible: { y: "0%", opacity: 1, transition: { duration: reduce ? 0.2 : 0.9, ease: EASE_OUT } },
  };

  const trigger = animateOnMount
    ? { animate: "visible" as const }
    : { whileInView: "visible" as const, viewport: { once: true, margin: "0px 0px -10% 0px" } };

  return (
    <Comp className={className} aria-label={text} initial="hidden" variants={container} {...trigger}>
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
        >
          <motion.span className="inline-block will-change-transform" variants={word}>
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Comp>
  );
}

/** Linha decorativa que "se desenha" da esquerda para a direita ao entrar na tela. */
export function DrawLine({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className={`block origin-left ${className}`}
      initial={{ scaleX: reduce ? 1 : 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.1, delay, ease: EASE_OUT }}
    />
  );
}

/** Botão/link "magnético": acompanha levemente o cursor no desktop. */
export function Magnetic({ children, strength = 0.28, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });
  const enabled = fine && !reduce;

  return (
    <motion.div
      ref={ref}
      className={`inline-flex ${className}`}
      style={enabled ? { x: sx, y: sy } : undefined}
      onPointerMove={(e) => {
        if (!enabled || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Inclinação 3D sutil seguindo o cursor (apenas desktop). */
export function Tilt({ children, max = 6, className = "" }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 20 });
  const sry = useSpring(ry, { stiffness: 160, damping: 20 });
  const enabled = fine && !reduce;

  return (
    <div className={`[perspective:1200px] ${className}`}>
      <motion.div
        ref={ref}
        style={enabled ? { rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" } : undefined}
        onPointerMove={(e) => {
          if (!enabled || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry.set(px * max * 2);
          rx.set(-py * max * 2);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Barra fina no topo indicando o progresso de leitura da página. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#087a70] via-[#12cdb7] to-[#4ef0dc]"
      style={{ scaleX }}
    />
  );
}

/** Luz suave em verde-petróleo que acompanha o cursor pelo site (apenas desktop). */
export function CursorSpotlight() {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const sx = useSpring(x, { stiffness: 90, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 90, damping: 22, mass: 0.6 });
  const enabled = fine && !reduce;

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [enabled, x, y]);

  const tx = useTransform(sx, (v) => v - 300);
  const ty = useTransform(sy, (v) => v - 300);

  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[1] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(18, 205, 183,0.09)_0%,rgba(18, 205, 183,0.035)_35%,transparent_70%)]"
      style={{ x: tx, y: ty }}
    />
  );
}

/** Faixa contínua com as tecnologias, rolando horizontalmente. */
export function Marquee({ items }: { items: string[] }) {
  const reduce = useReducedMotion();
  const row = (
    <ul className="flex shrink-0 items-center gap-10 sm:gap-14 pr-10 sm:pr-14" aria-hidden="true">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-10 sm:gap-14 whitespace-nowrap">
          <span className="font-display text-lg sm:text-2xl md:text-3xl font-semibold tracking-tight text-zinc-500 transition-colors duration-300 hover:text-[#f4f7f6]">
            {item}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#12cdb7]/70" />
        </li>
      ))}
    </ul>
  );

  if (reduce) {
    // Sem animação: lista que quebra linha e cabe em qualquer largura de tela
    return (
      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 px-6 max-w-5xl mx-auto">
        {items.map((item) => (
          <li key={item} className="font-display text-base sm:text-xl font-semibold tracking-tight text-zinc-400">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <span className="sr-only">{items.join(", ")}</span>
      <div className="marquee-track flex w-max group-hover:[animation-play-state:paused]">
        {row}
        {row}
      </div>
    </div>
  );
}
