import { ArrowDownRight, Instagram, Phone, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { BakeryProduct } from '../data/products';
import { formatInr } from '../utils/orderMath';

interface HeroSectionProps {
  products: BakeryProduct[];
  onSelectProduct: (product: BakeryProduct) => void;
  onOrderSignature: () => void;
}

const TOP_MARQUEE_ITEMS = [
  'FERRERO ROCHER',
  'RED VELVET CREAM',
  'BENTO CAKES',
  'ARTISAN COOKIES',
  'ROYAL RASMALAI',
  'LOTUS BISCOFF DRIP',
  'KITKAT CRUNCH',
  '¡ORDER FRESH!',
];

const BOTTOM_MARQUEE_ITEMS = [
  '100% EGGLESS',
  'HOMEMADE FRESH',
  'PURE VEG',
  'BAKED BY KHUSHI',
  'BENTO & COOKIE PACKS',
  'A TASTE WORTH REMEMBERING',
];

interface HangingSlot {
  productId: string;
  shortLabel: string;
  positionClass: string;
  stringHeightClass: string;
  animClass: string;
  depthTiltClass: string;
  delayMs: number;
}

const HANGING_SLOTS: HangingSlot[] = [
  {
    productId: 'rocher-hazelnut-cake',
    shortLabel: 'Ferrero Rocher',
    positionClass: 'left-1 top-0 sm:left-4 sm:top-0 lg:left-10 lg:-top-2',
    stringHeightClass: 'h-3 sm:h-4',
    animClass: 'animate-pendulum',
    depthTiltClass: '-rotate-2',
    delayMs: 0,
  },
  {
    productId: 'lotus-biscoff-cake',
    shortLabel: 'Lotus Biscoff',
    positionClass: 'right-1 top-0 sm:right-4 sm:top-0 lg:right-10 lg:-top-2',
    stringHeightClass: 'h-3 sm:h-4',
    animClass: 'animate-pendulum-alt',
    depthTiltClass: 'rotate-2',
    delayMs: 350,
  },
  {
    productId: 'kitkat-cake',
    shortLabel: 'KitKat Crunch',
    positionClass: 'hidden md:flex md:-left-2 md:top-[34%] lg:-left-4 lg:top-[33%]',
    stringHeightClass: 'h-3',
    animClass: 'animate-pendulum-alt',
    depthTiltClass: 'rotate-1',
    delayMs: 700,
  },
  {
    productId: 'red-velvet-cake',
    shortLabel: 'Red Velvet',
    positionClass: 'hidden md:flex md:-right-2 md:top-[34%] lg:-right-4 lg:top-[33%]',
    stringHeightClass: 'h-3',
    animClass: 'animate-pendulum',
    depthTiltClass: '-rotate-1',
    delayMs: 250,
  },
  {
    productId: 'pastel-floral-bento',
    shortLabel: 'Pastel Bento',
    positionClass: 'left-1 bottom-0 sm:left-8 sm:bottom-0 lg:left-14 lg:-bottom-1',
    stringHeightClass: 'h-3',
    animClass: 'animate-pendulum',
    depthTiltClass: 'rotate-2',
    delayMs: 500,
  },
  {
    productId: 'gulab-jamun-cake',
    shortLabel: 'Gulab Jamun',
    positionClass: 'right-1 bottom-0 sm:right-8 sm:bottom-0 lg:right-14 lg:-bottom-1',
    stringHeightClass: 'h-3',
    animClass: 'animate-pendulum-alt',
    depthTiltClass: '-rotate-2',
    delayMs: 150,
  },
];

export function HeroSection({
  products,
  onSelectProduct,
  onOrderSignature,
}: HeroSectionProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [spotlightId, setSpotlightId] = useState<string>('rocher-hazelnut-cake');
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [swingPulse, setSwingPulse] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerOffset({
      x: Number((nx * 16).toFixed(2)),
      y: Number((ny * 12).toFixed(2)),
    });
  };

  const handlePickRandomCake = () => {
    setSwingPulse((n) => n + 1);
    const pool = products.filter((p) => p.id !== spotlightId);
    const picked = pool[swingPulse % pool.length] ?? products[0];
    setSpotlightId(picked.id);
    onSelectProduct(picked);
  };

  const activePreviewProduct =
    products.find((p) => p.id === (hoveredId ?? spotlightId)) ?? products[0];

  return (
    <section
      id="top"
      className="relative overflow-x-clip bg-[#B21236] text-[#EFEFE3]"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointerOffset({ x: 0, y: 0 })}
    >
      {/* Subtle 3D radial studio spotlight behind crest stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 68% 42%, rgba(254,185,20,0.16), transparent 46%), radial-gradient(circle at 20% 25%, rgba(240,56,18,0.18), transparent 48%)',
        }}
      />

      <div className="relative mx-auto max-w-[1360px] px-4 pb-10 pt-3 sm:px-8 lg:pb-14 lg:pt-6">
        {/* Centered Kicker */}
        <p className="text-center font-title text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#EFEFE3] sm:text-sm">
          EGGLESS · HOMEMADE ·{' '}
          <span className="text-[#FEB914]">BAKED BY KHUSHI</span> · PURE VEG
        </p>

        {/* Main Centerpiece: 3D Extruded Typography + Interactive Hanging Cakes Orbiting Big 3D Crest Logo */}
        <div className="mt-4 grid grid-cols-1 items-center gap-6 lg:mt-6 lg:grid-cols-12 lg:gap-4">
          {/* Left Lockup */}
          <div className="text-center lg:col-span-5 lg:text-left">
            <h1
              className="font-title text-3d-hero font-black uppercase leading-[0.88] tracking-tight text-[#EFEFE3] -rotate-1"
              style={{
                fontSize: 'clamp(3.2rem, 7.2vw, 6.2rem)',
                textWrap: 'balance',
              }}
            >
              RJ19 <br />
              <span className="text-3d-gold text-[#FEB914]">BAKES</span>
            </h1>

            <p className="font-script mt-3 text-2xl text-[#EFEFE3] drop-shadow-[0_3px_6px_rgba(96,21,13,0.45)] sm:text-3xl">
              A Taste Worth Remembering
            </p>

            <p className="mx-auto mt-3 max-w-[46ch] text-base font-medium leading-relaxed text-[#EFEFE3]/95 lg:mx-0">
              Handcrafted 100% Eggless &amp; Pure Veg celebration cakes, mini Bento boxes, fresh
              artisan cookies, and small-batch bakes from Khushi’s home kitchen since 27 July 2026.
            </p>

            {/* Primary & Interactive 3D Tactile CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a
                href="#menu"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border-b-4 border-[#C78300] bg-[#FEB914] px-6 py-3 font-title text-xs font-black uppercase tracking-[0.08em] text-[#60150D] shadow-[0_12px_24px_rgba(60,10,6,0.34)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#EFEFE3] hover:border-[#C8BFB0] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFEFE3]"
              >
                <span>Explore {products.length} Bakes</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOrderSignature}
                className="inline-flex min-h-[46px] items-center rounded-full border-2 border-b-4 border-[#EFEFE3] bg-[#8E102C]/60 px-5 py-3 font-title text-xs font-extrabold uppercase tracking-[0.08em] text-[#EFEFE3] shadow-[0_10px_20px_rgba(60,10,6,0.28)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#EFEFE3] hover:text-[#B21236] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
              >
                Customize Signature Cake
              </button>

              <button
                type="button"
                onClick={handlePickRandomCake}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-b-4 border-[#4A0B10] bg-[#7C1820] px-4 py-2.5 font-title text-[11px] font-extrabold uppercase tracking-[0.07em] text-[#FEB914] ring-1 ring-[#FEB914]/60 shadow-[0_10px_20px_rgba(60,10,6,0.3)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#EFEFE3] hover:text-[#B21236] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pick My Cake</span>
              </button>
            </div>
          </div>

          {/* Right/Center Stage: BIG 3D Medallion Crest Logo + 6 Interactive Hanging Cakes */}
          <div className="lg:col-span-7">
            <div
              data-testid="hanging-cakes-stage"
              className="preserve-3d relative mx-auto flex h-[360px] w-full max-w-[360px] items-center justify-center sm:h-[470px] sm:max-w-[600px] lg:h-[535px] lg:max-w-[740px]"
            >
              {/* Layered 3D ambient shadow & gold orbital ring behind crest */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[246px] w-[246px] rounded-full border-2 border-dashed border-[#FEB914]/50 shadow-[0_0_55px_rgba(254,185,20,0.22)] sm:h-[348px] sm:w-[348px] lg:h-[388px] lg:w-[388px]"
              />

              {/* Rotating Stamp Ring + BIG 3D Tilting RJ19 Bakes Crest Logo */}
              <div
                className="preserve-3d relative z-10 flex h-[226px] w-[226px] items-center justify-center transition-transform duration-200 ease-out sm:h-[325px] sm:w-[325px] lg:h-[355px] lg:w-[355px]"
                style={{
                  transform: `perspective(1100px) rotateX(${(-pointerOffset.y * 0.75).toFixed(2)}deg) rotateY(${(pointerOffset.x * 0.75).toFixed(2)}deg) translate3d(${pointerOffset.x * 0.35}px, ${pointerOffset.y * 0.35}px, 24px)`,
                }}
              >
                <svg
                  viewBox="0 0 360 360"
                  aria-hidden="true"
                  className="animate-spin-slow pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    <path
                      id="crest-ring-path"
                      d="M 180, 180 m -158, 0 a 158,158 0 1,1 316,0 a 158,158 0 1,1 -316,0"
                    />
                  </defs>
                  <text
                    fill="#FEB914"
                    fontSize="14"
                    fontWeight="800"
                    letterSpacing="3.4"
                    fontFamily="Archivo, sans-serif"
                  >
                    <textPath href="#crest-ring-path" startOffset="0%">
                      • EGGLESS • HOMEMADE • PURE VEG • BAKED BY KHUSHI • RJ19 BAKES
                    </textPath>
                  </text>
                </svg>

                {/* 3D Embossed Bezel + Deep Drop Shadow */}
                <div className="relative z-10 rounded-full border-b-[8px] border-[#C68904] bg-gradient-to-br from-[#FFFDF7] via-[#EFEFE3] to-[#DFD5C2] p-2 shadow-[0_30px_68px_rgba(45,6,4,0.6),0_12px_24px_rgba(0,0,0,0.28)] ring-4 ring-[#FEB914] sm:p-2.5">
                  <img
                    src="./WhatsApp_Image_2026-12-07_at_11.59.14_AM_53e6f24c.jpeg"
                    alt="RJ19 Bakes official crest logo: Baked by Khushi, Eggless, Homemade, Pure Veg, 6376660957, @rj19_bakes, A Taste Worth Remembering"
                    referrerPolicy="no-referrer"
                    className="h-[174px] w-[174px] rounded-full object-cover shadow-inner sm:h-[258px] sm:w-[258px] lg:h-[282px] lg:w-[282px]"
                  />
                  {/* Specular rim reflection */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2 rounded-full bg-gradient-to-tr from-transparent via-white/10 to-white/30"
                  />
                </div>
              </div>

              {/* 6 Interactive 3D Hanging Cakes Around the Logo on Golden Threads */}
              {HANGING_SLOTS.map((slot, idx) => {
                const product = products.find((p) => p.id === slot.productId);
                if (!product) return null;
                const isHovered = hoveredId === product.id;
                const parallaxSign = idx % 2 === 0 ? -1 : 1;

                return (
                  <div
                    key={slot.productId}
                    className={`absolute z-20 flex flex-col items-center transition-transform duration-200 ease-out ${slot.positionClass}`}
                    style={{
                      transform: `perspective(900px) translate3d(${pointerOffset.x * parallaxSign * 0.75}px, ${pointerOffset.y * 0.65}px, 40px)`,
                    }}
                  >
                    {/* 3D Gold Brass Pin + Hanging Thread */}
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rounded-full border-b-2 border-[#945D00] bg-gradient-to-b from-[#FFE37E] to-[#FEB914] ring-2 ring-[#60150D]/45 shadow-md"
                    />
                    <span
                      aria-hidden="true"
                      className={`w-[2px] bg-gradient-to-b from-[#FEB914] to-[#EFEFE3] shadow-sm ${slot.stringHeightClass}`}
                    />

                    {/* Steady hit-target button with 3D extruded swinging cake pendant inside */}
                    <button
                      type="button"
                      data-cursor="cake"
                      onClick={() => onSelectProduct(product)}
                      onMouseEnter={() => {
                        setHoveredId(product.id);
                        setSpotlightId(product.id);
                      }}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(product.id)}
                      onBlur={() => setHoveredId(null)}
                      aria-label={`Customize hanging cake: ${product.name}, starting at ${formatInr(product.basePriceInr)}`}
                      className="group relative text-left transition-transform duration-200 hover:scale-110 hover:z-30 focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
                    >
                      <span
                        style={{ animationDelay: `${slot.delayMs}ms` }}
                        className={`block ${slot.animClass} ${slot.depthTiltClass} group-hover:rotate-0 group-hover:[animation-play-state:paused] rounded-2xl border-2 border-b-[6px] border-r-[3px] bg-[#EFEFE3] p-1 shadow-[0_18px_32px_rgba(45,6,4,0.52)] transition-all duration-200 group-hover:border-[#FEB914] ${
                          isHovered
                            ? 'border-[#FEB914] border-b-[#C98600] ring-4 ring-[#FEB914]/45'
                            : 'border-white border-b-[#CFC6B4] border-r-[#DED7C6]'
                        }`}
                      >
                        <span className="relative block h-14 w-16 overflow-hidden rounded-xl bg-[#EDEAE0] sm:h-20 sm:w-24 lg:h-[88px] lg:w-[104px]">
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className={`h-full w-full object-cover ${
                              product.imageFocus === 'bottom'
                                ? 'object-bottom scale-[1.12] origin-bottom'
                                : 'object-center'
                            }`}
                          />
                        </span>
                        <span className="mt-1 flex items-center justify-between gap-1 px-1 pb-0.5">
                          <span className="truncate font-cond text-[11px] font-extrabold uppercase leading-none text-[#B21236] sm:text-xs">
                            {slot.shortLabel}
                          </span>
                          <span className="hidden font-cond text-[11px] font-extrabold text-[#F03812] tabular-nums sm:inline">
                            {formatInr(product.basePriceInr)}
                          </span>
                        </span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Interactive hanging cake hint / active spotlight bar */}
            <div className="mt-1 flex items-center justify-center">
              <button
                type="button"
                onClick={() => onSelectProduct(activePreviewProduct)}
                className="group inline-flex items-center gap-2 rounded-full border-b-2 border-[#4A0B10] bg-[#7C1820]/95 px-4 py-1.5 text-xs font-bold text-[#EFEFE3] ring-1 ring-[#FEB914]/45 shadow-md transition-colors hover:bg-[#FEB914] hover:text-[#60150D]"
              >
                <span className="font-cond text-sm font-extrabold uppercase tracking-wide text-[#FEB914] group-hover:text-[#60150D]">
                  Click any hanging cake:
                </span>
                <span className="font-semibold">
                  {activePreviewProduct.name} ({formatInr(activePreviewProduct.basePriceInr)})
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom hero split info strip */}
        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[#EFEFE3]/25 pt-4 sm:flex-row sm:items-end">
          <div className="font-title text-xs font-extrabold uppercase tracking-[0.06em] text-[#EFEFE3] sm:text-sm">
            FROM A LITTLE HOME KITCHEN <br />
            TO EVERY CELEBRATION SINCE 27 JULY 2026.
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-extrabold uppercase tracking-[0.08em] text-[#EFEFE3] sm:justify-end">
            <a
              href="tel:6376660957"
              className="inline-flex items-center gap-1.5 hover:text-[#FEB914] tabular-nums"
            >
              <Phone className="h-3.5 w-3.5 text-[#FEB914]" aria-hidden="true" />
              <span>WHATSAPP: 6376660957</span>
            </a>
            <span className="inline-flex items-center gap-1.5">
              <Instagram className="h-3.5 w-3.5 text-[#FEB914]" aria-hidden="true" />
              <span>@RJ19_BAKES</span>
            </span>
            <span className="text-3d-gold font-cond text-xl font-extrabold text-[#FEB914] sm:text-2xl">
              ¡BAKED WITH LOVE!
            </span>
          </div>
        </div>
      </div>

      {/* Double Angled Marquee Ribbon */}
      <div className="relative overflow-hidden py-6">
        {/* Band 1: Saffron Gold angled strip with bold Crimson typography */}
        <div className="-mx-6 -rotate-[1.6deg] border-y-4 border-[#60150D]/20 bg-[#FEB914] py-2.5 shadow-[0_8px_20px_rgba(60,10,6,0.28)]">
          <div className="animate-marquee items-center gap-8 font-cond text-2xl font-extrabold uppercase tracking-[0.06em] text-[#B21236] sm:text-4xl">
            {[...TOP_MARQUEE_ITEMS, ...TOP_MARQUEE_ITEMS].map((item, idx) => (
              <span
                key={`top-${item}-${idx}`}
                className="inline-flex items-center gap-7 whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="text-[#F03812]" aria-hidden="true">
                  ★
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Band 2: Cream angled strip with Crimson text & Vermilion starbursts */}
        <div className="-mx-6 -mt-1 rotate-[1.2deg] border-y-2 border-[#B21236]/25 bg-[#EFEFE3] py-2 shadow-[0_12px_26px_rgba(60,10,6,0.28)]">
          <div className="animate-marquee-reverse items-center gap-8 font-cond text-lg font-extrabold uppercase tracking-[0.08em] text-[#B21236] sm:text-2xl">
            {[...BOTTOM_MARQUEE_ITEMS, ...BOTTOM_MARQUEE_ITEMS, ...BOTTOM_MARQUEE_ITEMS].map(
              (item, idx) => (
                <span
                  key={`bot-${item}-${idx}`}
                  className="inline-flex items-center gap-6 whitespace-nowrap"
                >
                  <span>{item}</span>
                  <span className="text-[#F03812]" aria-hidden="true">
                    ✱
                  </span>
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
