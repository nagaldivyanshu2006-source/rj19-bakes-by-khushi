import { ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onOpenBag: () => void;
  onOpenBakerDesk: () => void;
  pendingOrdersCount: number;
  isOutOfTown: boolean;
}

const EXCLAMATION_LETTERS = [
  { char: '¡', rotate: '-rotate-3' },
  { char: 'D', rotate: 'rotate-2' },
  { char: 'E', rotate: '-rotate-1' },
  { char: 'L', rotate: 'rotate-1' },
  { char: 'I', rotate: '-rotate-2' },
  { char: 'C', rotate: 'rotate-2' },
  { char: 'I', rotate: '-rotate-1' },
  { char: 'O', rotate: 'rotate-1' },
  { char: 'U', rotate: '-rotate-2' },
  { char: 'S', rotate: 'rotate-2' },
  { char: '!', rotate: '-rotate-3' },
];

export function Footer({
  onOpenBag,
  onOpenBakerDesk,
  pendingOrdersCount,
  isOutOfTown,
}: FooterProps) {
  return (
    <footer className="overflow-hidden bg-[#B21236] px-4 pb-8 pt-10 text-[#EFEFE3] sm:px-8">
      <div className="mx-auto max-w-[1320px]">
        {/* Cream top callout card */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <button
            type="button"
            onClick={onOpenBag}
            className="group rounded-3xl bg-[#EFEFE3] px-7 py-5 text-left text-[#B21236] shadow-[0_14px_32px_rgba(96,21,13,0.22)] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
          >
            <span className="block text-sm font-semibold text-[#60150D]">
              Planning a birthday, anniversary, or sweet surprise?
            </span>
            <span className="mt-1 inline-flex items-center gap-2 font-title text-2xl font-black uppercase tracking-tight text-[#B21236] sm:text-3xl">
              <span>ORDER WITH KHUSHI · 6376660957</span>
              <ArrowUpRight
                className="h-6 w-6 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </button>

          <p className="max-w-md text-sm font-medium leading-relaxed text-[#EFEFE3]/90">
            Thank you for being part of this journey. Every order, every kind word, and every
            celebration you trust us with becomes part of the RJ19 Bakes story.
          </p>
        </div>

        {/* Playful subtitle + Giant full-width cream exclamation */}
        <div className="mt-14 text-center">
          <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#FEB914] sm:text-sm">
            100% Pure Veg · Eggless · A Taste Worth Remembering!
          </p>

          <div
            aria-label="Delicious!"
            className="mt-2 flex flex-nowrap items-baseline justify-center overflow-hidden select-none"
          >
            {EXCLAMATION_LETTERS.map((item, idx) => (
              <span
                key={`${item.char}-${idx}`}
                className={`inline-block font-title font-black uppercase leading-[0.88] tracking-tight text-[#EFEFE3] ${item.rotate}`}
                style={{ fontSize: 'clamp(2.5rem, 11.4vw, 10.5rem)' }}
              >
                {item.char}
              </span>
            ))}
          </div>
        </div>

        {/* Hairline divider */}
        <div className="mt-6 border-t border-[#EFEFE3]/30 pt-6">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/WhatsApp_Image_2026-12-07_at_11.59.14_AM_53e6f24c.jpeg"
                alt="RJ19 Bakes crest logo"
                referrerPolicy="no-referrer"
                className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-[#FEB914]"
              />
              <div>
                <p className="font-title text-xl font-black uppercase tracking-tight text-[#EFEFE3]">
                  RJ19 BAKES
                </p>
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#FEB914]">
                  Baked by Khushi · Est. 27 July 2026
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold uppercase tracking-[0.06em] text-[#EFEFE3]">
              <a href="#menu" className="hover:text-[#FEB914]">
                Menu
              </a>
              <a href="#story" className="hover:text-[#FEB914]">
                Our Story
              </a>
              <a href="#craft" className="hover:text-[#FEB914]">
                Cake Craft
              </a>
              <a href="#reviews" className="hover:text-[#FEB914]">
                Reviews
              </a>
              <a href="#classes" className="hover:text-[#FEB914]">
                Classes
              </a>
              <a href="#contact" className="hover:text-[#FEB914]">
                Contact
              </a>
              <a href="mailto:rj19bakes@gmail.com" className="lowercase hover:text-[#FEB914]">
                rj19bakes@gmail.com
              </a>
              <span>@rj19_bakes</span>
              <span className="tabular-nums">WhatsApp: 6376660957</span>
              <span className="text-[#EFEFE3]/75">
                © {new Date().getFullYear()} RJ19 Bakes
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="font-title text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#FEB914]">
              PSST... CLICK THE HANGING CAKES AROUND THE LOGO ABOVE TO ORDER.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenBakerDesk}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#FEB914]/50 bg-[#7C1820] px-3.5 py-1 font-title text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#EFEFE3] transition-colors hover:bg-[#FEB914] hover:text-[#60150D]"
              >
                <span>Baker Order Desk</span>
                {pendingOrdersCount > 0 && (
                  <span className="rounded-full bg-[#FEB914] px-1.5 py-0.5 text-[10px] font-black text-[#60150D] tabular-nums">
                    {pendingOrdersCount}
                  </span>
                )}
                {isOutOfTown && (
                  <span className="rounded-full bg-[#F03812] px-1.5 py-0.5 text-[10px] font-black text-white">
                    Away
                  </span>
                )}
              </button>
              <a
                href="https://www.google.com/maps/search/?api=1&query=B201+Globcon+Splendora+Palanpur+Surat+395009"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#EFEFE3]/90 hover:text-[#FEB914] underline underline-offset-4"
              >
                B201 Globcon Splendora, Palanpur, Surat - 395009
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
