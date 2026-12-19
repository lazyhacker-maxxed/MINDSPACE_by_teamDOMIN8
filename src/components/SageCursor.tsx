import { useEffect, useRef, useState } from 'react';

interface SageCursorProps {
  enabled: boolean;
  nightMode: boolean;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, label, [role="button"], [role="radio"], [role="checkbox"], [role="switch"]';

/**
 * Lightweight custom circular flashlight cursor with a soft sage-green radial glow.
 * - Night Mode: hides the default desktop cursor, carves a soft illuminating beam through
 *   the dark forest surroundings, expands on interactive hover, and ripples on click.
 * - Day Mode: keeps a gentle breathing sage aura and subtle click ripples.
 * - Automatically disabled on touch devices and when reduced motion is preferred.
 */
export function SageCursor({ enabled, nightMode }: SageCursorProps) {
  const veilRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  const [isFinePointer, setIsFinePointer] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(1);
  const nightModeRef = useRef(nightMode);
  nightModeRef.current = nightMode;

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setIsFinePointer(mq.matches && !reduced.matches);
    update();
    mq.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  // Hide the native desktop cursor strictly in Night Mode when enabled
  useEffect(() => {
    const shouldHide = enabled && isFinePointer && nightMode;
    document.documentElement.classList.toggle('ms-hide-cursor', shouldHide);
    return () => {
      document.documentElement.classList.remove('ms-hide-cursor');
    };
  }, [enabled, isFinePointer, nightMode]);

  useEffect(() => {
    if (!enabled || !isFinePointer) return;

    const veilEl = veilRef.current;
    const glowEl = glowRef.current;
    const ringEl = ringRef.current;
    const dotEl = dotRef.current;
    if (!glowEl || !ringEl || !dotEl) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let beamX = targetX;
    let beamY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let visible = false;
    let hovering = false;
    let pressing = false;
    let rafId = 0;

    const tick = () => {
      const isNight = nightModeRef.current;

      // Smooth exponential follow for beam and outer halo
      beamX += (targetX - beamX) * 0.14;
      beamY += (targetY - beamY) * 0.14;
      ringX += (targetX - ringX) * 0.22;
      ringY += (targetY - ringY) * 0.22;

      // Night Mode: soft darkness veil with illuminated circular flashlight cutout
      if (veilEl) {
        const radius = pressing ? 235 : hovering ? 275 : 210;
        veilEl.style.background = `radial-gradient(circle ${radius}px at ${beamX}px ${beamY}px, rgba(164, 212, 162, 0.08) 0%, rgba(7, 15, 10, 0.22) 42%, rgba(3, 8, 5, 0.66) 100%)`;
        veilEl.style.opacity = isNight ? (visible ? '1' : '0.5') : '0';
      }

      // Soft sage-green radial flashlight glow
      const glowScale = pressing ? 0.92 : hovering ? 1.24 : 1;
      glowEl.style.transform = `translate3d(${beamX - 180}px, ${beamY - 180}px, 0) scale(${glowScale})`;
      glowEl.style.opacity = visible ? (isNight ? '1' : '0.68') : '0';

      // Circular flashlight rim / interactive hover ring
      const ringScale = pressing ? 0.8 : hovering ? 1.75 : 1;
      ringEl.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0) scale(${ringScale})`;
      ringEl.style.opacity = visible ? (isNight ? (hovering ? '0.95' : '0.72') : hovering ? '0.65' : '0.32') : '0';

      // Crisp inner sage center dot (visible when system cursor is hidden in Night Mode)
      dotEl.style.transform = `translate3d(${targetX - 3.5}px, ${targetY - 3.5}px, 0) scale(${pressing ? 0.75 : hovering ? 1.25 : 1})`;
      dotEl.style.opacity = visible && isNight ? '1' : '0';

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      const el = e.target as Element | null;
      hovering = Boolean(el && el.closest(INTERACTIVE_SELECTOR));
    };

    const onLeave = () => {
      visible = false;
      pressing = false;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pressing = true;
      const id = nextId.current++;
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 1450);
    };

    const onUp = () => {
      pressing = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [enabled, isFinePointer]);

  if (!enabled || !isFinePointer) return null;

  return (
    <>
      {/* Night Mode darkness veil with smooth carved circular flashlight beam (behind UI controls) */}
      <div
        ref={veilRef}
        className="pointer-events-none fixed inset-0 z-[5] opacity-0 transition-opacity duration-500"
        style={{ willChange: 'opacity' }}
        aria-hidden="true"
      />

      {/* Custom circular flashlight glow, hover ring, center pointer dot & click ripples */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
        <div
          ref={glowRef}
          className="absolute top-0 left-0 h-[360px] w-[360px] opacity-0 transition-opacity duration-300"
          style={{ willChange: 'transform, opacity' }}
        >
          <div
            className="ms-cursor-breath h-full w-full rounded-full"
            style={{
              background: nightMode
                ? 'radial-gradient(circle, rgba(192, 228, 184, 0.34) 0%, rgba(126, 178, 128, 0.16) 36%, rgba(86, 134, 92, 0.04) 62%, transparent 74%)'
                : 'radial-gradient(circle, var(--ms-cursor-glow) 0%, rgba(162, 198, 158, 0.08) 44%, transparent 72%)',
            }}
          />
        </div>

        {/* Circular flashlight halo that expands on interactive hover */}
        <div
          ref={ringRef}
          className="absolute top-0 left-0 h-8 w-8 rounded-full border opacity-0 transition-opacity duration-200"
          style={{
            borderColor: nightMode ? 'rgba(186, 224, 180, 0.78)' : 'var(--ms-ripple)',
            background: nightMode
              ? 'radial-gradient(circle, rgba(220, 240, 212, 0.22) 0%, rgba(132, 182, 134, 0.06) 65%, transparent 100%)'
              : 'transparent',
            willChange: 'transform, opacity',
          }}
        />

        {/* Crisp luminous sage center dot replacing the hidden native cursor in Night Mode */}
        <div
          ref={dotRef}
          className="absolute top-0 left-0 h-[7px] w-[7px] rounded-full opacity-0 transition-opacity duration-150"
          style={{
            backgroundColor: '#e4f2dc',
            boxShadow: '0 0 12px 3px rgba(154, 210, 154, 0.65)',
            willChange: 'transform, opacity',
          }}
        />

        {/* Subtle expanding concentric click ripples */}
        {ripples.map((r) => (
          <span key={r.id}>
            <span
              className="ms-cursor-ripple absolute h-14 w-14 rounded-full border"
              style={{
                left: r.x,
                top: r.y,
                borderColor: nightMode ? 'rgba(182, 224, 178, 0.72)' : 'var(--ms-ripple)',
              }}
            />
            <span
              className="ms-cursor-ripple-echo absolute h-14 w-14 rounded-full border"
              style={{
                left: r.x,
                top: r.y,
                borderColor: nightMode ? 'rgba(162, 210, 158, 0.5)' : 'var(--ms-ripple)',
              }}
            />
          </span>
        ))}
      </div>
    </>
  );
}
