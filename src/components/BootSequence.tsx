import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const sequence = [
  "> inicializando portfolio...",
  "> carregando projetos...",
  "> estabelecendo conexão...",
  "> sistema online \u2713"
];

export function BootSequence({ onComplete }: { onComplete: () => void }) {
  const isMobileDevice = typeof window !== 'undefined' && window.innerWidth < 768;
  const [step, setStep] = useState(0);
  const [isDone, setIsDone] = useState(isMobileDevice);

  useEffect(() => {
    // On mobile devices or when reduced motion is preferred, complete immediately
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const reducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (isMobile || reducedMotion) {
      setIsDone(true);
      onComplete();
      return;
    }

    // Safety timeout: never block the user for more than 1.4 seconds
    const failsafe = setTimeout(() => {
      setIsDone(true);
      onComplete();
    }, 1400);

    if (step < sequence.length) {
      const timer = setTimeout(() => {
        setStep(prev => prev + 1);
      }, step === sequence.length - 1 ? 400 : 200); 
      return () => {
        clearTimeout(timer);
        clearTimeout(failsafe);
      };
    } else {
      const timer = setTimeout(() => {
        setIsDone(true);
        onComplete();
      }, 250);
      return () => {
        clearTimeout(timer);
        clearTimeout(failsafe);
      };
    }
  }, [step, onComplete]);

  if (isMobileDevice) {
    return null;
  }

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {!isDone && (
        <motion.div 
          key="boot-screen-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col justify-end p-8 bg-[#050505] font-mono text-cyan-400 text-sm md:text-base pointer-events-none"
        >
          <div className="max-w-7xl mx-auto w-full">
            {sequence.slice(0, step).map((text, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2"
              >
                {text}
              </motion.div>
            ))}
            {step < sequence.length && (
              <motion.div 
                animate={{ opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                className="w-2 h-4 bg-cyan-400 inline-block align-middle ml-2 mb-2"
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
