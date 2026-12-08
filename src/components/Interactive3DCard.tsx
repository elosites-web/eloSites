import React, { useRef, useEffect } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform, useReducedMotion } from 'motion/react';
import { getMotionTier, shouldReduceMedia } from '../mediaPrefs';
import { MOTION_CONFIG } from '../motionConfig';

interface Interactive3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  animatedBorder?: boolean; // Borda animada em conic gradient
  style?: React.CSSProperties;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  allowDrag?: boolean; // Mantido para compatibilidade de tipos, sem captura de toque para não bloquear o scroll
}

export const Interactive3DCard: React.FC<Interactive3DCardProps> = ({
  children,
  className = '',
  maxTilt = 1.5,
  glare = true,
  animatedBorder = false,
  style = {},
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const systemPrefersReduced = useReducedMotion();
  const prefersReduced = Boolean(systemPrefersReduced || shouldReduceMedia());
  const tier = getMotionTier();
  const glareEnabled = glare && !prefersReduced && tier !== 'none';

  // Tilt 3D real (guia: "tilt inclina o card em resposta à posição do
  // ponteiro"). O maxTilt era aceito mas nunca aplicado — agora o card
  // inclina de verdade (rotateX/rotateY com mola), só com mouse e só no
  // tier 'full'. No toque, o tilt vem do scroll (ver abaixo); em 'none',
  // o card fica estático. Mola em motionConfig.cardTiltSpring.
  const tiltEnabled = !prefersReduced && tier === 'full' && maxTilt > 0;
  const rotateXmv = useMotionValue(0);
  const rotateYmv = useMotionValue(0);
  const mouseRotateX = useSpring(rotateXmv, MOTION_CONFIG.cardTiltSpring);
  const mouseRotateY = useSpring(rotateYmv, MOTION_CONFIG.cardTiltSpring);

  // Tilt por scroll (celular): no toque não há mouse, então o tilt 3D do
  // guia não aparecia em nada no celular. Agora, no tier 'lite', o card
  // inclina conforme atravessa a viewport — entra inclinado para frente,
  // fica reto no centro e inclina para trás ao sair — o mesmo tilt, dirigido
  // pelo dedo em vez do cursor. Teto em motionConfig.scrollTiltMaxDeg.
  // No 'full' continua o tilt de mouse; em 'none', nada.
  const scrollTiltEnabled = !prefersReduced && tier === 'lite';
  const { scrollYProgress: cardScrollProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const scrollTiltTarget = Math.min(maxTilt, MOTION_CONFIG.scrollTiltMaxDeg);
  const scrollRotateXRaw = useTransform(
    cardScrollProgress,
    [0, 0.5, 1],
    [scrollTiltTarget, 0, -scrollTiltTarget]
  );
  const scrollRotateX = useSpring(scrollRotateXRaw, MOTION_CONFIG.cardTiltSpring);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.pointerType && e.pointerType !== 'mouse') || (!glareEnabled && !tiltEnabled)) return;

    pointerPosRef.current.x = e.clientX;
    pointerPosRef.current.y = e.clientY;

    if (rafIdRef.current !== null) return;

    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = cardRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = pointerPosRef.current.x - rect.left;
      const y = pointerPosRef.current.y - rect.top;

      if (glareEnabled) {
        const glareEl = glareRef.current;
        if (glareEl) {
          const gx = Math.max(0, Math.min(100, Math.round((x / rect.width) * 100)));
          const gy = Math.max(0, Math.min(100, Math.round((y / rect.height) * 100)));
          glareEl.style.background = `radial-gradient(circle 280px at ${gx}% ${gy}%, rgba(59, 130, 246, 0.12), transparent 70%)`;
          glareEl.style.opacity = '1';
        }
      }

      if (tiltEnabled) {
        const relX = x / rect.width - 0.5;
        const relY = y / rect.height - 0.5;
        rotateYmv.set(relX * 2 * maxTilt);
        rotateXmv.set(-relY * 2 * maxTilt);
      }
    });
  };

  const handlePointerLeave = () => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
    rotateXmv.set(0);
    rotateYmv.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className={`interactive-3d-card-root relative rounded-2xl ${animatedBorder ? 'glow-border-animated' : ''} ${className}`}
      style={{
        touchAction: 'pan-y',
        overscrollBehaviorY: 'auto',
        rotateX: scrollTiltEnabled ? scrollRotateX : mouseRotateX,
        rotateY: mouseRotateY,
        transformPerspective: 900,
        ...style,
      }}
    >
      {children}

      {/* Brilho especular dinâmico no mouse — pointer-events-none para nunca interceptar cliques/scroll */}
      {glareEnabled && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500 z-20 overflow-hidden"
          style={{ opacity: 0 }}
        />
      )}
    </motion.div>
  );
};
