import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  const orbRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const targetRef = useRef({ x: -200, y: -200 });
  const glowPosRef = useRef({ x: -200, y: -200 });
  const interactiveRef = useRef(false);
  const pressedRef = useRef(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineMq = window.matchMedia('(pointer: fine)');
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fineMq.matches || reduceMq.matches) return;

    setEnabled(true);

    let rafId = 0;

    const isInteractive = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'a, button, [role="button"], input, select, label, [data-cursor="pointer"]'
        )
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        if (visibleRef.current) {
          visibleRef.current = false;
          setVisible(false);
        }
        return;
      }

      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;

      if (!visibleRef.current) {
        visibleRef.current = true;
        glowPosRef.current.x = e.clientX;
        glowPosRef.current.y = e.clientY;
        setVisible(true);
      }

      const nextInteractive = isInteractive(e.target);
      if (nextInteractive !== interactiveRef.current) {
        interactiveRef.current = nextInteractive;
        setHoveringInteractive(nextInteractive);
      }

      if (orbRef.current) {
        orbRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(${
          pressedRef.current ? 0.85 : 1
        })`;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pressedRef.current = true;
      setPressed(true);
    };

    const onPointerUp = () => {
      pressedRef.current = false;
      setPressed(false);
    };

    const onMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const tx = targetRef.current.x;
      const ty = targetRef.current.y;
      const gx = glowPosRef.current.x;
      const gy = glowPosRef.current.y;

      const dx = tx - gx;
      const dy = ty - gy;

      glowPosRef.current.x += dx * 0.14;
      glowPosRef.current.y += dy * 0.14;

      const speed = Math.min(1, Math.hypot(dx, dy) / 48);
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const stretchX = 1 + speed * 0.32;
      const stretchY = 1 - speed * 0.12;
      const hoverScale = interactiveRef.current ? 1.28 : 1;
      const clickFactor = pressedRef.current ? 0.86 : 1;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${glowPosRef.current.x}px, ${glowPosRef.current.y}px, 0) translate(-50%, -50%) rotate(${angleDeg}deg) scale(${
          hoverScale * stretchX * clickFactor
        }, ${hoverScale * stretchY * clickFactor}) rotate(${-angleDeg}deg)`;
      }
    };

    rafId = requestAnimationFrame(animate);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[70] overflow-hidden transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Smooth blurred golden light aura following the cursor */}
      <div
        ref={glowRef}
        className="absolute top-0 left-0 h-32 w-32 rounded-full blur-xl transition-opacity duration-300"
        style={{
          background: hoveringInteractive
            ? 'radial-gradient(circle, rgba(217,155,22,0.34) 0%, rgba(242,184,48,0.14) 48%, transparent 74%)'
            : 'radial-gradient(circle, rgba(242,184,48,0.26) 0%, rgba(217,155,22,0.10) 48%, transparent 74%)',
          willChange: 'transform',
        }}
      />

      {/* Soft inner blurred golden core */}
      <div
        ref={orbRef}
        className={`absolute top-0 left-0 rounded-full blur-[3px] transition-[width,height,background-color] duration-200 ${
          pressed
            ? 'h-4 w-4 bg-[#6E1D16]/45'
            : hoveringInteractive
              ? 'h-6 w-6 bg-[#D99B16]/40'
              : 'h-4 w-4 bg-[#F2B830]/55'
        }`}
        style={{ willChange: 'transform' }}
      />
    </div>
  );
};
