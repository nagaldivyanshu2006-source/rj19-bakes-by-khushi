import { ArrowUpRight, Layers, Rotate3d } from 'lucide-react';
import { useState } from 'react';
import { STORY_CHAPTERS } from '../data/story';
import { WaveDivider } from './WaveDivider';

interface DefinitionAndCraftProps {
  onSelectCakeById: (productId: string) => void;
}

const CRAFT_STEPS = [
  {
    num: '01',
    name: 'THE SPONGE',
    desc: 'Warm vanilla, cardamom, or rich cocoa crumb, baked fresh in small home-kitchen batches.',
  },
  {
    num: '02',
    name: 'THE CREAM',
    desc: 'Light, cloud-soft whipped cream or silky dark truffle ganache layered by hand.',
  },
  {
    num: '03',
    name: 'THE DRIP',
    desc: 'Slow caramel butterscotch, Lotus Biscoff spread, or glossy dark Belgian ganache drips.',
  },
  {
    num: '04',
    name: 'THE CROWN',
    desc: 'Roasted Ferrero Rocher pralines, fresh fruits, gulab jamuns, or velvet cream curls.',
  },
  {
    num: '05',
    name: 'THE MEMORY!',
    desc: 'Personalized with your celebration message. Baked with love. Ready for your table.',
  },
];

interface CakeFlavorTheme {
  id: string;
  productId: string;
  label: string;
  badgeText: string;
  spongeDark: string;
  spongeMid: string;
  spongeTop: string;
  creamSide: string;
  creamTop: string;
  drip: string;
  dripStroke: string;
  crownA: string;
  crownB: string;
}

const FLAVOR_THEMES: CakeFlavorTheme[] = [
  {
    id: 'biscoff',
    productId: 'lotus-biscoff-cake',
    label: 'Lotus Biscoff',
    badgeText: 'LOTUS BISCOFF',
    spongeDark: '#6A3818',
    spongeMid: '#8C4E24',
    spongeTop: '#A86130',
    creamSide: '#F3E6D3',
    creamTop: '#FFF7EB',
    drip: '#C87628',
    dripStroke: '#8E4D12',
    crownA: '#D98636',
    crownB: '#B21236',
  },
  {
    id: 'rocher',
    productId: 'rocher-hazelnut-cake',
    label: 'Ferrero Rocher',
    badgeText: 'FERRERO ROCHER',
    spongeDark: '#3A190C',
    spongeMid: '#592914',
    spongeTop: '#783B1E',
    creamSide: '#703D23',
    creamTop: '#8C5233',
    drip: '#2A1008',
    dripStroke: '#150603',
    crownA: '#FEB914',
    crownB: '#8C4E24',
  },
  {
    id: 'redvelvet',
    productId: 'red-velvet-cake',
    label: 'Red Velvet',
    badgeText: 'RED VELVET',
    spongeDark: '#6E0C22',
    spongeMid: '#9B1432',
    spongeTop: '#B21236',
    creamSide: '#F6EEDF',
    creamTop: '#FFFBF3',
    drip: '#DFD2BC',
    dripStroke: '#C1B197',
    crownA: '#B21236',
    crownB: '#FFFBF3',
  },
  {
    id: 'truffle',
    productId: 'chocolate-truffle-cake',
    label: 'Dark Truffle',
    badgeText: 'DARK TRUFFLE',
    spongeDark: '#36130C',
    spongeMid: '#4E1D13',
    spongeTop: '#6A291B',
    creamSide: '#4B2219',
    creamTop: '#5E2B20',
    drip: '#240D08',
    dripStroke: '#140604',
    crownA: '#FEB914',
    crownB: '#6E281B',
  },
  {
    id: 'rasmalai',
    productId: 'rasmalai-cake',
    label: 'Royal Rasmalai',
    badgeText: 'ROYAL RASMALAI',
    spongeDark: '#9A631D',
    spongeMid: '#C6842C',
    spongeTop: '#DFA041',
    creamSide: '#FDEFC8',
    creamTop: '#FFF8E3',
    drip: '#FEB914',
    dripStroke: '#C68504',
    crownA: '#F5C43D',
    crownB: '#538D22',
  },
  {
    id: 'strawberry',
    productId: 'strawberry-cream-cake',
    label: 'Strawberry',
    badgeText: 'BERRY CREAM',
    spongeDark: '#874D32',
    spongeMid: '#AC6747',
    spongeTop: '#C98360',
    creamSide: '#FAD6DE',
    creamTop: '#FFEBF0',
    drip: '#E03E68',
    dripStroke: '#9E1D40',
    crownA: '#B21236',
    crownB: '#F03812',
  },
];

type CakeStyleMode = 'cake' | 'bento' | 'cupcake';

export function DefinitionAndCraft({ onSelectCakeById }: DefinitionAndCraftProps) {
  const [activeChapterId, setActiveChapterId] = useState(STORY_CHAPTERS[0].id);
  const [activeStepIdx, setActiveStepIdx] = useState(4);
  const [activeFlavorId, setActiveFlavorId] = useState<string>('biscoff');
  const [flagMessage, setFlagMessage] = useState<string>('RJ19 BAKES');
  const [cakeMode, setCakeMode] = useState<CakeStyleMode>('cake');
  const [exploded3D, setExploded3D] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 6, ry: -6 });

  const activeChapter = STORY_CHAPTERS.find((c) => c.id === activeChapterId) ?? STORY_CHAPTERS[0];
  const activeStep = CRAFT_STEPS[activeStepIdx] ?? CRAFT_STEPS[4];
  const activeFlavor = FLAVOR_THEMES.find((f) => f.id === activeFlavorId) ?? FLAVOR_THEMES[0];
  const cleanFlagText = (flagMessage.trim() || 'RJ19 BAKES').slice(0, 14).toUpperCase();

  const handleStageMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({
      rx: Number((6 - py * 16).toFixed(2)),
      ry: Number((px * 22).toFixed(2)),
    });
  };

  const handleOrderSelectedMode = () => {
    if (cakeMode === 'bento') {
      onSelectCakeById('pastel-floral-bento');
      return;
    }
    if (cakeMode === 'cupcake') {
      onSelectCakeById('butter-cookies-300g');
      return;
    }
    onSelectCakeById(activeFlavor.productId);
  };

  // Vertical explode offsets for dramatic 3D layer separation
  const exSponge = exploded3D ? 18 : 0;
  const exCream = exploded3D ? 4 : 0;
  const exDrip = exploded3D ? -14 : 0;
  const exCrown = exploded3D ? -30 : 0;
  const exTopper = exploded3D ? -42 : 0;

  return (
    <>
      {/* Dictionary Definition + Founder Story Section on Cream Paper */}
      <section
        id="definition"
        className="relative overflow-hidden bg-[#EDEAE0] px-4 py-16 text-[#60150D] sm:px-8 lg:py-24"
      >
        <div id="story" className="scroll-mt-20 mx-auto max-w-[1240px]">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left staggered 3D tilted clickable cake photos */}
            <div className="relative flex flex-col gap-6 sm:flex-row lg:col-span-5 lg:flex-col">
              <button
                type="button"
                data-cursor="cake"
                onClick={() => onSelectCakeById('rocher-hazelnut-cake')}
                aria-label="Inspect and customize Ferrero Rocher Cake"
                className="group relative -rotate-3 overflow-hidden rounded-2xl border-4 border-white border-b-[8px] border-r-[6px] border-b-[#D5CCBA] border-r-[#E3DCCD] bg-white text-left shadow-[0_20px_40px_rgba(96,21,13,0.22)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B21236]"
              >
                <img
                  src="./justbake_rocher_cake_1796728901936.jpg"
                  alt="Ferrero Rocher Cake crafted by RJ19 Bakes"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-full border-b-2 border-[#7C1820] bg-[#B21236] px-3 py-1 font-cond text-xs font-extrabold uppercase tracking-wider text-[#EFEFE3] shadow-md">
                  Ferrero Rocher · Click to Order
                </span>
              </button>

              <button
                type="button"
                data-cursor="cake"
                onClick={() => onSelectCakeById('pastel-floral-bento')}
                aria-label="Inspect and customize Pastel Floral Bento Cake"
                className="group relative rotate-2 overflow-hidden rounded-2xl border-4 border-white border-b-[8px] border-r-[6px] border-b-[#D5CCBA] border-r-[#E3DCCD] bg-white text-left shadow-[0_20px_40px_rgba(96,21,13,0.22)] transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 hover:scale-[1.02] sm:mt-8 lg:ml-12 lg:mt-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B21236]"
              >
                <img
                  src="./bento_pastel_cake_1796728902360.jpg"
                  alt="Pastel Floral Bento Cake from RJ19 Bakes"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-full border-b-2 border-[#B37500] bg-[#FEB914] px-3 py-1 font-cond text-xs font-extrabold uppercase tracking-wider text-[#60150D] shadow-md">
                  Mini Bento Box · Click to Order
                </span>
              </button>
            </div>

            {/* Right yellow-dashed 3D Paper Definition & Chapter Card */}
            <article className="ticket-dashed-border rotate-[0.8deg] rounded-xl border-b-[8px] border-r-[4px] border-[#D8D1C0] bg-[#EFEFE3] p-6 shadow-[0_22px_48px_rgba(96,21,13,0.16)] sm:p-10 lg:col-span-7">
              <div className="border-b-2 border-[#B21236] pb-4">
                <h2 className="font-title text-4xl font-black uppercase tracking-tight text-[#B21236] sm:text-6xl">
                  RJ19 BAKES
                </h2>
                <p className="mt-1 font-title text-xs font-bold uppercase tracking-[0.1em] text-[#B21236] sm:text-sm">
                  [R-J-19 · BAKES] home bakery · <em className="italic">baked by Khushi</em>
                </p>
              </div>

              {/* Interactive Story Chapter Tabs */}
              <div
                role="tablist"
                aria-label="Founder story chapters"
                className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {STORY_CHAPTERS.map((chapter) => {
                  const active = chapter.id === activeChapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveChapterId(chapter.id)}
                      className={`min-h-[42px] rounded-lg border-b-2 px-3 py-2 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236] ${
                        active
                          ? 'border-[#6E0D22] bg-[#B21236] text-[#EFEFE3] shadow-sm'
                          : 'border-[#D5CCB8] bg-[#EDEAE0] text-[#60150D] hover:bg-[#FEB914]'
                      }`}
                    >
                      <span
                        className={`block font-cond text-xs font-bold uppercase ${
                          active ? 'text-[#FEB914]' : 'text-[#F03812]'
                        }`}
                      >
                        Chapter {chapter.index}
                      </span>
                      <span className="block text-xs font-bold whitespace-nowrap">
                        {chapter.tabLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-3 text-base leading-relaxed text-[#60150D]">
                <p className="font-title text-xs font-extrabold uppercase tracking-[0.1em] text-[#F03812]">
                  {activeChapter.index}. {activeChapter.subtitle}
                </p>
                <h3 className="font-title text-2xl font-extrabold uppercase text-[#B21236]">
                  {activeChapter.title}
                </h3>
                {activeChapter.paragraphs.map((para, idx) => (
                  <p key={para}>
                    {idx === 0 ? (
                      <>
                        {para.split('27 July 2026').map((part, i, arr) =>
                          i < arr.length - 1 ? (
                            <span key={i}>
                              {part}
                              <mark className="rounded bg-[#FEB914] px-1.5 py-0.5 font-bold text-[#60150D]">
                                27 July 2026
                              </mark>
                            </span>
                          ) : (
                            part
                          )
                        )}
                      </>
                    ) : (
                      para
                    )}
                  </p>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#B21236]/20 pt-4">
                <p className="font-script text-xl text-[#F03812] sm:text-2xl">
                  {activeChapter.quote}
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <WaveDivider topColor="#EDEAE0" bottomColor="#2C9FA2" />

      {/* Teal Interactive 3D Cake Studio */}
      <section
        id="craft"
        className="scroll-mt-20 relative overflow-hidden bg-[#2C9FA2] px-4 py-16 text-[#EFEFE3] sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#FEB914] sm:text-sm">
                INTERACTIVE 3D STUDIO · 100% EGGLESS OPTIONS
              </p>
              <h2 className="font-title mt-2 text-4xl font-black uppercase leading-[0.94] tracking-tight text-[#EFEFE3] drop-shadow-[0_4px_0_#196A6D] sm:text-6xl">
                A CAKE, <br />
                MADE WITH LOVE.
              </h2>
            </div>

            <div className="max-w-sm lg:text-right">
              <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#FEB914]">
                STEP {activeStep.num} · BUILD &amp; PREVIEW YOUR 3D CAKE
              </p>
              <p className="font-cond mt-1 text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">
                {activeStep.name}
              </p>
              <p className="mt-2 text-sm text-[#EFEFE3]/95 sm:text-base">{activeStep.desc}</p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* 01..05 interactive step selector + 3D format & flavor switcher */}
            <div className="space-y-5 lg:col-span-5">
              <ol className="space-y-2">
                {CRAFT_STEPS.map((step, idx) => {
                  const isSelected = idx === activeStepIdx;
                  return (
                    <li key={step.num}>
                      <button
                        type="button"
                        onClick={() => setActiveStepIdx(idx)}
                        className={`flex w-full items-baseline gap-4 rounded-xl border-b-2 px-4 py-2 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914] ${
                          isSelected
                            ? 'border-[#C8BFB0] bg-[#EFEFE3] text-[#B21236] shadow-[0_10px_24px_rgba(0,0,0,0.2)]'
                            : 'border-transparent text-[#EFEFE3]/80 hover:bg-white/10 hover:text-[#EFEFE3]'
                        }`}
                      >
                        <span
                          className={`font-cond text-lg font-extrabold tabular-nums ${
                            isSelected ? 'text-[#F03812]' : 'text-[#FEB914]'
                          }`}
                        >
                          {step.num}
                        </span>
                        <span className="font-cond text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                          {step.name}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* 3D Format, Flavor Theme Switcher & Live Topper Message Input */}
              <div className="rounded-2xl border-2 border-[#EFEFE3]/35 border-b-[6px] border-b-[#125355] bg-[#1B7679] p-4 shadow-[0_18px_36px_rgba(0,0,0,0.2)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFE3]/20 pb-3">
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="3D Bake Format">
                    {(
                      [
                        { id: 'cake', label: 'Layer Cake' },
                        { id: 'bento', label: 'Bento Box' },
                        { id: 'cupcake', label: 'Cupcake' },
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setCakeMode(mode.id)}
                        className={`min-h-[34px] rounded-full px-3 py-1 font-title text-[11px] font-extrabold uppercase transition-colors ${
                          cakeMode === mode.id
                            ? 'bg-[#EFEFE3] text-[#B21236] shadow-sm'
                            : 'bg-[#155C5E] text-[#EFEFE3] hover:bg-[#2C9FA2]'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExploded3D((prev) => !prev)}
                    aria-pressed={exploded3D}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 font-title text-[11px] font-extrabold uppercase transition-colors ${
                      exploded3D
                        ? 'bg-[#FEB914] text-[#60150D]'
                        : 'bg-[#155C5E] text-[#FEB914] hover:bg-[#FEB914] hover:text-[#60150D]'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{exploded3D ? 'Assembled 3D' : 'Explode 3D'}</span>
                  </button>
                </div>

                <p className="mt-3 font-title text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#FEB914]">
                  1. Switch Cake Flavor
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FLAVOR_THEMES.map((flavor) => {
                    const selected = flavor.id === activeFlavor.id;
                    return (
                      <button
                        key={flavor.id}
                        type="button"
                        onClick={() => {
                          setActiveFlavorId(flavor.id);
                          setActiveStepIdx(4);
                        }}
                        className={`min-h-[36px] rounded-full px-3 py-1 font-title text-xs font-extrabold uppercase transition-colors ${
                          selected
                            ? 'bg-[#FEB914] text-[#60150D] shadow-sm'
                            : 'bg-[#2C9FA2] text-[#EFEFE3] hover:bg-[#EFEFE3] hover:text-[#B21236]'
                        }`}
                      >
                        {flavor.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="craft-flag-text"
                    className="block font-title text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#FEB914]"
                  >
                    2. Preview Topper Text
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <input
                      id="craft-flag-text"
                      type="text"
                      maxLength={14}
                      value={flagMessage}
                      onChange={(e) => {
                        setFlagMessage(e.target.value);
                        setActiveStepIdx(4);
                      }}
                      placeholder="HAPPY BDAY!"
                      className="min-h-[40px] flex-1 rounded-xl border-2 border-[#EFEFE3]/35 bg-[#EFEFE3] px-3 py-1.5 font-title text-xs font-extrabold uppercase text-[#60150D] focus:border-[#FEB914] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleOrderSelectedMode}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border-b-2 border-[#6E0D22] bg-[#B21236] px-4 py-1.5 font-title text-xs font-black uppercase tracking-wider text-[#EFEFE3] transition-colors hover:bg-[#FEB914] hover:text-[#60150D] whitespace-nowrap"
                    >
                      <span>Order This</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive 3D Perspective Stage */}
            <div
              data-cursor="tilt"
              className="relative flex flex-col items-center justify-center lg:col-span-7"
              onMouseMove={handleStageMove}
              onMouseLeave={() => setStageTilt({ rx: 6, ry: -6 })}
            >
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#1B7679]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FEB914]">
                <Rotate3d className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Move pointer over pedestal to tilt in 3D</span>
              </div>

              <div
                className="w-full max-w-[560px] transition-transform duration-150 ease-out"
                style={{
                  transform: `perspective(1100px) rotateX(${stageTilt.rx}deg) rotateY(${stageTilt.ry}deg)`,
                }}
              >
                <svg
                  viewBox="0 0 560 390"
                  role="img"
                  aria-label={`Interactive 3D cake layers showing ${activeStep.name} in ${activeFlavor.label}`}
                  className="w-full drop-shadow-[0_28px_40px_rgba(0,0,0,0.34)]"
                >
                  <defs>
                    <linearGradient id="craft-cylinder" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={activeFlavor.spongeDark} />
                      <stop offset="35%" stopColor={activeFlavor.spongeTop} />
                      <stop offset="75%" stopColor={activeFlavor.spongeMid} />
                      <stop offset="100%" stopColor={activeFlavor.spongeDark} />
                    </linearGradient>
                    <linearGradient id="craft-cream-grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={activeFlavor.creamSide} />
                      <stop offset="38%" stopColor={activeFlavor.creamTop} />
                      <stop offset="100%" stopColor={activeFlavor.creamSide} />
                    </linearGradient>
                    <linearGradient id="craft-board" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#1B1A1A" />
                      <stop offset="45%" stopColor="#3B3939" />
                      <stop offset="100%" stopColor="#1F1E1E" />
                    </linearGradient>
                  </defs>

                  {/* 3D Dark Slate Cake Board Pedestal */}
                  <ellipse cx="280" cy="348" rx="235" ry="18" fill="#103E40" opacity="0.45" />
                  <polygon
                    points="56,300 504,300 538,340 22,340"
                    fill="url(#craft-board)"
                    stroke="#141313"
                    strokeWidth="3"
                  />
                  <rect x="22" y="340" width="516" height="14" rx="3" fill="#141313" />

                  {cakeMode === 'bento' ? (
                    /* Interactive 3D Open Cream Bento Lunchbox */
                    <g>
                      {/* Open Bento Lid behind */}
                      <polygon
                        points="142,202 418,202 446,120 170,120"
                        fill="#F4EDE0"
                        stroke="#D2C7B4"
                        strokeWidth="3"
                      />
                      {/* Open Bento Base Tray */}
                      <polygon
                        points="135,282 425,282 454,322 106,322"
                        fill="#EAE0CE"
                        stroke="#C5B8A2"
                        strokeWidth="3"
                      />
                      <polygon
                        points="106,322 454,322 442,334 118,334"
                        fill="#CFC3AE"
                      />
                      {/* Mini Bento Cake Layers */}
                      <g transform={`translate(0, ${exSponge})`} opacity={activeStepIdx >= 0 ? 1 : 0.25}>
                        <ellipse cx="280" cy="296" rx="96" ry="18" fill={activeFlavor.spongeDark} />
                        <rect x="184" y="242" width="192" height="54" fill="url(#craft-cylinder)" />
                        <ellipse cx="280" cy="242" rx="96" ry="18" fill={activeFlavor.spongeTop} />
                      </g>
                      {activeStepIdx >= 1 && (
                        <g transform={`translate(0, ${exCream})`}>
                          <ellipse cx="280" cy="290" rx="100" ry="18" fill={activeFlavor.creamSide} />
                          <rect x="180" y="226" width="200" height="64" fill="url(#craft-cream-grad)" />
                          <ellipse cx="280" cy="226" rx="100" ry="19" fill={activeFlavor.creamTop} />
                        </g>
                      )}
                      {activeStepIdx >= 2 && (
                        <g transform={`translate(0, ${exDrip})`}>
                          <ellipse cx="280" cy="224" rx="98" ry="18" fill={activeFlavor.drip} />
                          <path
                            d="M182,224 C182,212 378,212 378,224 L378,242 C360,242 360,266 344,266 C328,266 328,240 312,240 C296,240 296,272 280,272 C264,272 264,240 248,240 C232,240 232,266 216,266 C200,266 200,242 182,242 Z"
                            fill={activeFlavor.drip}
                          />
                        </g>
                      )}
                      {activeStepIdx >= 3 && (
                        <g transform={`translate(0, ${exCrown})`}>
                          {[216, 248, 280, 312, 344].map((cx, i) => (
                            <circle
                              key={cx}
                              cx={cx}
                              cy={i % 2 === 0 ? 216 : 222}
                              r="10"
                              fill={i % 2 === 0 ? activeFlavor.crownA : activeFlavor.crownB}
                              stroke="#60150D"
                              strokeWidth="2"
                            />
                          ))}
                        </g>
                      )}
                    </g>
                  ) : cakeMode === 'cupcake' ? (
                    /* Interactive 3D Giant Studio Cupcake */
                    <g>
                      <ellipse cx="280" cy="306" rx="84" ry="14" fill="#181717" opacity="0.55" />
                      {/* Fluted Cupcake Liner */}
                      <g transform={`translate(0, ${exSponge})`} opacity={activeStepIdx >= 0 ? 1 : 0.25}>
                        <polygon
                          points="196,214 364,214 340,304 220,304"
                          fill="#B21236"
                          stroke="#6E0B21"
                          strokeWidth="2.5"
                        />
                        {[224, 248, 272, 296, 320, 336].map((x) => (
                          <line
                            key={x}
                            x1={x}
                            y1="216"
                            x2={280 + (x - 280) * 0.72}
                            y2="302"
                            stroke="#7C1820"
                            strokeWidth="2"
                          />
                        ))}
                        <ellipse cx="280" cy="214" rx="84" ry="18" fill={activeFlavor.spongeTop} />
                      </g>
                      {activeStepIdx >= 1 && (
                        <g transform={`translate(0, ${exCream})`}>
                          <ellipse cx="280" cy="208" rx="92" ry="24" fill="url(#craft-cream-grad)" />
                          <ellipse cx="280" cy="182" rx="76" ry="21" fill={activeFlavor.creamTop} />
                          <ellipse cx="280" cy="158" rx="54" ry="17" fill={activeFlavor.creamSide} />
                        </g>
                      )}
                      {activeStepIdx >= 2 && (
                        <g transform={`translate(0, ${exDrip})`}>
                          <path
                            d="M206,184 Q280,210 354,184 Q330,152 280,126 Q230,152 206,184 Z"
                            fill={activeFlavor.drip}
                            opacity="0.92"
                          />
                        </g>
                      )}
                      {activeStepIdx >= 3 && (
                        <g transform={`translate(0, ${exCrown})`}>
                          <circle
                            cx="280"
                            cy="118"
                            r="18"
                            fill={activeFlavor.crownA}
                            stroke="#60150D"
                            strokeWidth="2.5"
                          />
                          <circle cx="274" cy="112" r="5" fill="#FFFFFF" opacity="0.65" />
                        </g>
                      )}
                    </g>
                  ) : (
                    /* Volumetric 3D Celebration Layer Cake (default mode) */
                    <g>
                      {/* Layer 1: 3D Sponge Base */}
                      <g
                        transform={`translate(0, ${exSponge})`}
                        opacity={activeStepIdx >= 0 ? 1 : 0.25}
                        className="transition-transform duration-300"
                      >
                        <ellipse cx="280" cy="296" rx="145" ry="26" fill={activeFlavor.spongeDark} />
                        <rect x="135" y="220" width="290" height="76" fill="url(#craft-cylinder)" />
                        <ellipse cx="280" cy="220" rx="145" ry="26" fill={activeFlavor.spongeTop} />
                      </g>

                      {/* Layer 2: 3D Cream Frosting */}
                      {activeStepIdx >= 1 && (
                        <g
                          transform={`translate(0, ${exCream})`}
                          className="transition-transform duration-300"
                        >
                          <ellipse cx="280" cy="288" rx="150" ry="25" fill={activeFlavor.creamSide} />
                          <rect x="130" y="192" width="300" height="96" fill="url(#craft-cream-grad)" />
                          <ellipse cx="280" cy="192" rx="150" ry="26" fill={activeFlavor.creamTop} />
                        </g>
                      )}

                      {/* Layer 3: 3D Drip Glaze */}
                      {activeStepIdx >= 2 && (
                        <g
                          transform={`translate(0, ${exDrip})`}
                          className="transition-transform duration-300"
                        >
                          <path
                            d="M130,192 C130,176 430,176 430,192 L430,216 C416,216 416,252 402,252 C388,252 388,212 374,212 C360,212 360,264 344,264 C328,264 328,218 314,218 C300,218 300,258 282,258 C264,258 264,216 250,216 C236,216 236,269 220,269 C204,269 204,214 190,214 C176,214 176,246 160,246 C145,246 145,214 130,214 Z"
                            fill={activeFlavor.drip}
                            stroke={activeFlavor.dripStroke}
                            strokeWidth="2"
                          />
                          <ellipse cx="280" cy="190" rx="148" ry="24" fill={activeFlavor.drip} />
                          <ellipse cx="242" cy="184" rx="74" ry="8" fill="#FFFFFF" opacity="0.18" />
                        </g>
                      )}

                      {/* Layer 4: 3D Fruit / Berry / Praline Crown */}
                      {activeStepIdx >= 3 && (
                        <g
                          transform={`translate(0, ${exCrown})`}
                          className="transition-transform duration-300"
                        >
                          {[175, 225, 280, 335, 385].map((cx, i) => (
                            <g key={cx}>
                              <circle
                                cx={cx}
                                cy={i % 2 === 0 ? 180 : 186}
                                r="17"
                                fill={i % 2 === 0 ? activeFlavor.crownA : activeFlavor.crownB}
                                stroke="#60150D"
                                strokeWidth="2.5"
                              />
                              <circle
                                cx={cx - 5}
                                cy={(i % 2 === 0 ? 180 : 186) - 5}
                                r="4.5"
                                fill="#EFEFE3"
                                opacity="0.75"
                              />
                            </g>
                          ))}
                        </g>
                      )}
                    </g>
                  )}

                  {/* Layer 5: 3D Celebration Topper Flag */}
                  {activeStepIdx >= 4 && (
                    <g
                      transform={`translate(0, ${exTopper})`}
                      className="transition-transform duration-300"
                    >
                      <line
                        x1="280"
                        y1={cakeMode === 'cupcake' ? 112 : cakeMode === 'bento' ? 206 : 178}
                        x2="280"
                        y2="76"
                        stroke="#60150D"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="280"
                        cy="72"
                        r="9"
                        fill="#FEB914"
                        stroke="#60150D"
                        strokeWidth="3"
                      />
                      <rect
                        x="284"
                        y="82"
                        width="142"
                        height="40"
                        rx="7"
                        fill="#B21236"
                        stroke="#EFEFE3"
                        strokeWidth="2.5"
                      />
                      <text
                        x="355"
                        y="108"
                        textAnchor="middle"
                        fill="#EFEFE3"
                        fontSize="16"
                        fontWeight="800"
                        fontFamily="Barlow Condensed, sans-serif"
                        letterSpacing="1"
                      >
                        {cleanFlagText}
                      </text>
                    </g>
                  )}

                  {/* Curved 3D sticker title */}
                  <text
                    x="412"
                    y="328"
                    textAnchor="middle"
                    fill="#EFEFE3"
                    fontSize="28"
                    fontWeight="800"
                    fontFamily="Barlow Condensed, sans-serif"
                    letterSpacing="1"
                    transform="rotate(-3, 412, 328)"
                    stroke="#1A1919"
                    strokeWidth="1"
                  >
                    {cakeMode === 'bento'
                      ? 'MINI BENTO'
                      : cakeMode === 'cupcake'
                        ? 'CUPCAKE'
                        : activeFlavor.badgeText}
                  </text>
                </svg>
              </div>

              {/* Progress bar */}
              <div className="mt-2 h-2 w-full max-w-[540px] overflow-hidden rounded-full bg-white/25 shadow-inner">
                <div
                  className="h-full bg-[#FEB914] transition-all duration-200"
                  style={{ width: `${((activeStepIdx + 1) / CRAFT_STEPS.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="#2C9FA2" bottomColor="#EDEAE0" />
    </>
  );
}
