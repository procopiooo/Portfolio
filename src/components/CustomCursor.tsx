import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

export function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);
  const [isHoveringCTA, setIsHoveringCTA] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check for touch device or reduced motion
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (isTouchDevice || reducedMotion) {
      return;
    }

    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handleElementHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Check if hovering over buttons, links, or project cards
      const isClickable = target.closest('a, button') !== null;
      const isCard = target.closest('.group') !== null && !isClickable; // Basic check for cards
      
      setIsHovering(isClickable || isCard);
      
      // Check specifically for the CTA button to give it a green highlight
      const isCTA = target.closest('a[href^="mailto:"], a[href^="https://wa.me"]') !== null;
      setIsHoveringCTA(isCTA);
    };

    window.addEventListener('mousemove', updateMousePosition);
    window.addEventListener('mouseout', handleMouseLeave);
    window.addEventListener('mouseover', handleMouseEnter);
    window.addEventListener('mouseover', handleElementHover);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
      window.removeEventListener('mouseout', handleMouseLeave);
      window.removeEventListener('mouseover', handleMouseEnter);
      window.removeEventListener('mouseover', handleElementHover);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <motion.div
      className={`fixed top-0 left-0 w-8 h-8 rounded-full border-2 pointer-events-none z-[100] mix-blend-difference flex items-center justify-center`}
      animate={{
        x: mousePosition.x - 16,
        y: mousePosition.y - 16,
        scale: isHoveringCTA ? 1.5 : (isHovering ? 1.2 : 1),
        borderColor: isHoveringCTA ? 'rgba(16, 185, 129, 0.8)' : 'rgba(255, 255, 255, 0.5)',
        backgroundColor: isHoveringCTA ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
      }}
      transition={{
        type: 'spring',
        stiffness: 150,
        damping: 15,
        mass: 0.5,
      }}
    />
  );
}
