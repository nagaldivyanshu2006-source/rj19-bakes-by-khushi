import { useEffect, useState } from 'react';

const STRIPES = ['#B21236', '#F03812', '#FE8826', '#FEB914', '#2C9FA2'];
const LETTERS = [
  { char: 'R', rotate: '-rotate-6 translate-y-2' },
  { char: 'J', rotate: 'rotate-3 -translate-y-1' },
  { char: '1', rotate: '-rotate-3 translate-y-1' },
  { char: '9', rotate: 'rotate-6 -translate-y-2' },
];

export function TopasCurtain() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'done';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'done';
    return 'visible';
  });

  useEffect(() => {
    if (phase !== 'visible') return;
    const exitTimer = window.setTimeout(() => setPhase('exiting'), 850);
    const doneTimer = window.setTimeout(() => setPhase('done'), 1300);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      role="presentation"
      onClick={() => setPhase('exiting')}
      className={`fixed inset-0 z-50 grid cursor-pointer grid-cols-5 transition-transform duration-500 ease-in-out ${
        phase === 'exiting' ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {STRIPES.map((color) => (
        <div key={color} style={{ backgroundColor: color }} className="h-full w-full" />
      ))}

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <div className="flex items-baseline justify-center gap-1 select-none sm:gap-3">
          {LETTERS.map((item) => (
            <span
              key={item.char}
              className={`font-title font-black text-[#EFEFE3] drop-shadow-[0_12px_28px_rgba(96,21,13,0.28)] ${item.rotate}`}
              style={{ fontSize: 'clamp(4.5rem, 16vw, 12rem)', lineHeight: 0.85 }}
            >
              {item.char}
            </span>
          ))}
        </div>

        <span className="mt-4 inline-flex items-center rounded-full bg-[#B21236] px-6 py-2.5 font-title text-xs font-extrabold uppercase tracking-[0.1em] text-[#EFEFE3] shadow-xl sm:text-sm">
          Warming up Khushi’s home oven...
        </span>
      </div>

      <span className="pointer-events-none absolute bottom-6 left-6 font-title text-sm font-black uppercase tracking-wider text-[#EFEFE3]">
        ¡BAKED WITH LOVE!
      </span>
    </div>
  );
}
