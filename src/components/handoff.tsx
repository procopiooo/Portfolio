import { ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Passagem lateral entre duas seções (pedido do Mateus: da tela inicial para o Sobre o
 * site "vai para a direita" em vez de descer).
 *
 * As duas seções ficam lado a lado dentro de uma tela presa (sticky). A rolagem vertical
 * comanda tudo, em três fases:
 *   1. a primeira seção rola normalmente até o fim dela;
 *   2. a tela desliza para o lado: a primeira sai pela esquerda e a segunda entra pela direita;
 *   3. a segunda seção rola normalmente até o fim dela, e a página segue.
 * Funciona igual com o dedo no celular. Com prefers-reduced-motion, as duas seções ficam
 * uma embaixo da outra, como antes.
 */

/** Posição de rolagem de cada seção que está dentro de uma passagem lateral (para o menu). */
const PANEL_PADDING = 'pt-14 sm:pt-16 pb-24 lg:pb-6';

export const handoffScrollTargets: Record<string, () => number> = {};

export function HorizontalHandoff({
  first,
  second,
  firstId,
  secondId,
  firstClassName = PANEL_PADDING,
  secondClassName = PANEL_PADDING,
}: {
  first: ReactNode;
  second?: ReactNode;
  firstId: string;
  secondId?: string;
  /** Espaço em volta de cada painel (a tela inicial já tem o seu; o Sobre precisa sair de baixo da barra de status e do dock). */
  firstClassName?: string;
  secondClassName?: string;
}) {
  const reduce = useReducedMotion();
  const hasSecond = Boolean(second);
  const outerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);
  // a: quanto a 1ª seção rola por dentro; d: distância da passagem lateral; b: quanto a 2ª rola
  const [dims, setDims] = useState({ a: 0, d: 800, b: 0, vh: 800 });

  useLayoutEffect(() => {
    if (reduce || !hasSecond) return;
    const measure = () => {
      const vh = stageRef.current?.clientHeight || window.innerHeight;
      const h1 = firstRef.current?.scrollHeight || 0;
      const h2 = secondRef.current?.scrollHeight || 0;
      const next = { a: Math.max(0, h1 - vh), d: Math.round(vh * 0.9), b: Math.max(0, h2 - vh), vh };
      setDims((cur) =>
        Math.abs(cur.a - next.a) < 2 && Math.abs(cur.b - next.b) < 2 && Math.abs(cur.d - next.d) < 2 ? cur : next,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (firstRef.current) ro.observe(firstRef.current);
    if (secondRef.current) ro.observe(secondRef.current);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [reduce, hasSecond]);

  const total = dims.a + dims.d + dims.b;
  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] });
  const px = useTransform(scrollYProgress, (p) => p * total);
  const firstY = useTransform(px, (v) => -Math.min(Math.max(v, 0), dims.a));
  const rowX = useTransform(px, (v) => `${-(Math.min(Math.max(v - dims.a, 0), dims.d) / dims.d) * 50}%`);
  const secondY = useTransform(px, (v) => -Math.min(Math.max(v - dims.a - dims.d, 0), dims.b));
  // Leve inclinação e perda de brilho de quem sai, para a passagem ter profundidade
  const firstOpacity = useTransform(px, [dims.a, dims.a + dims.d * 0.8], [1, 0.25]);
  const secondOpacity = useTransform(px, [dims.a + dims.d * 0.2, dims.a + dims.d], [0.25, 1]);
  const lineScale = useTransform(px, [dims.a, dims.a + dims.d], [0, 1]);

  // O menu leva direto ao começo de cada seção dentro da passagem
  useLayoutEffect(() => {
    if (reduce || !hasSecond) return;
    const top = () => (outerRef.current ? outerRef.current.getBoundingClientRect().top + window.scrollY : 0);
    handoffScrollTargets[firstId] = () => top();
    if (secondId) handoffScrollTargets[secondId] = () => top() + dims.a + dims.d;
    return () => {
      delete handoffScrollTargets[firstId];
      if (secondId) delete handoffScrollTargets[secondId];
    };
  }, [reduce, hasSecond, firstId, secondId, dims.a, dims.d]);

  // Sem segunda seção (sem trajetória cadastrada) ou com menos movimento: uma embaixo da outra
  if (reduce || !hasSecond) {
    return (
      <>
        {first}
        {second}
      </>
    );
  }

  return (
    <div ref={outerRef} className="relative w-full" style={{ height: dims.vh + total }}>
      <div ref={stageRef} className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <motion.div style={{ x: rowX }} className="flex h-full w-[200%] will-change-transform">
          <motion.div style={{ opacity: firstOpacity }} className="relative h-full w-1/2 overflow-hidden">
            <motion.div ref={firstRef} style={{ y: firstY }} className={firstClassName}>
              {first}
            </motion.div>
          </motion.div>
          <motion.div style={{ opacity: secondOpacity }} className="relative h-full w-1/2 overflow-hidden">
            <motion.div ref={secondRef} style={{ y: secondY }} className={secondClassName}>
              {second}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Trilho de progresso da passagem, embaixo da barra de status */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-14 sm:top-16 h-px bg-white/[0.06]">
          <motion.div style={{ scaleX: lineScale }} className="h-full origin-left bg-gradient-to-r from-[#4ef0dc] to-[#3d8bff]" />
        </div>
      </div>
    </div>
  );
}
