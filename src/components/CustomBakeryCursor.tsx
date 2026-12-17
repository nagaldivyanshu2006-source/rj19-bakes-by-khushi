import { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'pointer' | 'cake' | 'tilt' | 'text';

interface SprinkleBurst {
  id: number;
  x: number;
  y: number;
}

const SPRINKLE_VECTORS = [
  { tx: -32, ty: -34, rot: -45, color: '#FEB914' },
  { tx: 34, ty: -30, rot: 55, color: '#F03812' },
  { tx: 40, ty: 10, rot: 90, color: '#2C9FA2' },
  { tx: 22, ty: 38, rot: 145, color: '#EFEFE3' },
  { tx: -28, ty: 32, rot: -120, color: '#B21236' },
  { tx: -40, ty: -4, rot: -85, color: '#FE8826' },
];

function detectCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'default';
  if (target.closest('input, textarea, select')) return 'text';
  if (target.closest('[data-cursor="tilt"]')) return 'tilt';
  if (target.closest('[data-cursor="cake"]')) return 'cake';
  if (target.closest('a, button, [role="tab"], [role="button"], label[for]')) return 'pointer';
  return 'default';
}

export function CustomBakeryCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [bursts, setBursts] = useState<SprinkleBurst[]>([]);

  const coreRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');
  const burstSeq = useRef(0);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapability = () => {
      const active = finePointer.matches && !reducedMotion.matches;
      setEnabled(active);
      document.documentElement.classList.toggle('has-custom-cursor', active);
    };

    syncCapability();
    finePointer.addEventListener('change', syncCapability);
    reducedMotion.addEventListener('change', syncCapability);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      finePointer.removeEventListener('change', syncCapability);
      reducedMotion.removeEventListener('change', syncCapability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;

      targetPos.current.x = event.clientX;
      targetPos.current.y = event.clientY;

      if (!visibleRef.current) {
        visibleRef.current = true;
        ringPos.current.x = event.clientX;
        ringPos.current.y = event.clientY;
        setVisible(true);
      }

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }

      const nextMode = detectCursorMode(event.target);
      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      setPressed(true);
      const id = ++burstSeq.current;
      setBursts((prev) => [...prev.slice(-4), { id, x: event.clientX, y: event.clientY }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, 420);
    };

    const handlePointerUp = () => {
      setPressed(false);
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    const tick = () => {
      // Faster lerp factor (0.35) for ultra-fast, snappy responsive movement
      ringPos.current.x += (targetPos.current.x - ringPos.current.x) * 0.35;
      ringPos.current.y += (targetPos.current.y - ringPos.current.y) * 0.35;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const badgeLabel =
    mode === 'cake' ? 'ORDER' : mode === 'tilt' ? 'TILT' : mode === 'pointer' ? 'VIEW' : null;

  return (
    <>
      {/* Sprinkle Click Bursts */}
      {bursts.map((burst) => (
        <div
          key={burst.id}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[9997]"
          style={{ transform: `translate3d(${burst.x}px, ${burst.y}px, 0)` }}
        >
          {SPRINKLE_VECTORS.map((vec, i) => (
            <span
              key={i}
              className="animate-sprinkle-pop absolute -left-1 -top-1 block h-2 w-3.5 rounded-full shadow-md"
              style={
                {
                  backgroundColor: vec.color,
                  '--tx': `${vec.tx}px`,
                  '--ty': `${vec.ty}px`,
                  '--rot': `${vec.rot}deg`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ))}

      {/* Elite Bar Topas Glowing Follower Badge */}
      <div
        ref={ringRef}
        aria-hidden="true"
        data-cursor-ring="true"
        data-cursor-mode={mode}
        className={`pointer-events-none fixed left-0 top-0 z-[9998] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`flex items-center justify-center rounded-full transition-all duration-150 ease-out ${
            mode === 'cake'
              ? 'h-24 w-24 border-2 border-[#FEB914] bg-[#B21236] text-[#FEB914] shadow-[0_16px_40px_rgba(178,18,54,0.65)] ring-4 ring-[#FEB914]/40'
              : mode === 'tilt'
                ? 'h-24 w-24 border-2 border-dashed border-[#FEB914] bg-[#2C9FA2] text-[#FEB914] shadow-[0_14px_36px_rgba(44,159,162,0.65)] ring-4 ring-[#FEB914]/40'
                : mode === 'pointer'
                  ? 'h-20 w-20 border-2 border-[#FEB914] bg-[#EFEFE3] text-[#B21236] shadow-[0_12px_32px_rgba(96,21,13,0.4)] ring-4 ring-[#FEB914]/30'
                  : mode === 'text'
                    ? 'h-6 w-6 opacity-0'
                    : 'h-12 w-12 border-2 border-[#FEB914] bg-[#B21236]/40 shadow-[0_0_20px_rgba(254,185,20,0.5)]'
          } ${pressed ? 'scale-75' : 'scale-100'}`}
        >
          {badgeLabel && (
            <span className="font-title text-sm font-black uppercase tracking-[0.12em] drop-shadow">
              {badgeLabel}
            </span>
          )}
        </div>
      </div>

      {/* Center Precision Target Core */}
      <div
        ref={coreRef}
        aria-hidden="true"
        data-cursor-core="true"
        className={`pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {mode === 'text' ? (
          <div className="h-5 w-[3px] rounded-full bg-[#B21236] ring-2 ring-white" />
        ) : (
          <div
            className={`h-3.5 w-3.5 rounded-full bg-[#FEB914] ring-2 ring-[#B21236] shadow-[0_0_10px_rgba(254,185,20,0.9)] transition-transform duration-75 ${
              pressed ? 'scale-50' : 'scale-100'
            }`}
          />
        )}
      </div>
    </>
  );
}


