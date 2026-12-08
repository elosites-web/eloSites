import React, { useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { getMotionTier, shouldReduceMedia } from '../mediaPrefs';
import { MOTION_CONFIG } from '../motionConfig';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  href?: string;
  target?: string;
  rel?: string;
  className?: string;
  /** Deslocamento máximo (px) em direção ao cursor. 0 = sem atração (só brilho). */
  strength?: number;
  glowColor?: string;
  ariaLabel?: string;
  /** Classe do wrapper externo (ex.: "w-full sm:w-auto" para o botão esticar no mobile). */
  wrapperClassName?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  href,
  target,
  rel,
  className = '',
  strength = 0,
  glowColor = 'rgba(6, 182, 212, 0.35)',
  ariaLabel,
  wrapperClassName = '',
}) => {
  const buttonRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const systemPrefersReduced = useReducedMotion();
  const isReduced = Boolean(systemPrefersReduced || shouldReduceMedia());
  const canGlow = !isReduced && getMotionTier() !== 'none';

  // Atração magnética real (guia: "magnetic button desloca levemente o botão
  // na direção do cursor"). Antes o `strength` era aceito mas nunca deslocava
  // nada — agora o botão é puxado até `strength` px em direção ao ponteiro,
  // com mola, e volta ao soltar. Só com mouse e só no tier 'full'; no toque
  // ou em 'lite'/'none', o botão fica parado (o brilho continua onde houver).
  const magneticEnabled = canGlow && getMotionTier() === 'full' && strength > 0;
  const xMv = useMotionValue(0);
  const yMv = useMotionValue(0);
  const x = useSpring(xMv, MOTION_CONFIG.magneticSpring);
  const y = useSpring(yMv, MOTION_CONFIG.magneticSpring);

  // Feedback de toque (celular): no toque não há cursor para puxar o botão,
  // então o botão afunda levemente ao ser pressionado — o equivalente tátil
  // do magnético. Só fora do tier 'none'; em 'none', sem movimento.

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canGlow || (e.pointerType && e.pointerType !== 'mouse')) return;

    pointerPosRef.current.x = e.clientX;
    pointerPosRef.current.y = e.clientY;

    if (rafRef.current !== null) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = buttonRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = pointerPosRef.current.x - rect.left;
      const py = pointerPosRef.current.y - rect.top;

      const glowEl = glowRef.current;
      if (glowEl) {
        const gx = Math.max(0, Math.min(100, (px / rect.width) * 100));
        const gy = Math.max(0, Math.min(100, (py / rect.height) * 100));
        glowEl.style.background = `radial-gradient(circle 90px at ${gx}% ${gy}%, ${glowColor}, transparent 70%)`;
        glowEl.style.opacity = '1';
      }

      if (magneticEnabled) {
        const dx = px - rect.width / 2;
        const dy = py - rect.height / 2;
        xMv.set(Math.max(-strength, Math.min(strength, dx * 0.25)));
        yMv.set(Math.max(-strength, Math.min(strength, dy * 0.25)));
      }
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
    xMv.set(0);
    yMv.set(0);
  };

  const commonProps = {
    className: `relative flex items-center justify-center font-medium transition-colors select-none overflow-hidden ${className}`,
    onClick,
    'aria-label': ariaLabel,
  };

  const glowSpan = canGlow ? (
    <span
      ref={glowRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none transition-opacity duration-300 rounded-[inherit]"
      style={{ opacity: 0 }}
    />
  ) : null;

  return (
    <motion.div
      ref={buttonRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      whileTap={isReduced || getMotionTier() === 'none' ? undefined : { scale: 0.97 }}
      className={`inline-block ${wrapperClassName}`}
      style={{ x, y }}
    >
      {href ? (
        <a {...commonProps} href={href} target={target} rel={rel}>
          {glowSpan}
          <span className="relative z-10 flex items-center gap-2">{children}</span>
        </a>
      ) : (
        <button {...commonProps} type="button">
          {glowSpan}
          <span className="relative z-10 flex items-center gap-2">{children}</span>
        </button>
      )}
    </motion.div>
  );
};
