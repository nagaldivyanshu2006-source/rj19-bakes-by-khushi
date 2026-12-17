import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
}

const NAV_ITEMS = [
  { label: 'Menu', href: '#menu' },
  { label: 'Our Story', href: '#story' },
  { label: 'Cake Craft', href: '#craft' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Classes', href: '#classes' },
  { label: 'Contact', href: '#contact' },
];

export function Header({ bagCount, onOpenBag }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 pointer-events-none">
      {/* 5-color top accent stripe */}
      <div className="grid h-1.5 w-full grid-cols-5">
        <div className="bg-[#B21236]" />
        <div className="bg-[#F03812]" />
        <div className="bg-[#FE8826]" />
        <div className="bg-[#FEB914]" />
        <div className="bg-[#2C9FA2]" />
      </div>

      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-8 sm:py-3">
        {/* Zone 1: Cream tilted oval brand seal with RJ19 Bakes crest */}
        <a
          href="#top"
          className="pointer-events-auto inline-flex -rotate-1 items-center gap-2 rounded-full border-2 border-[#B21236]/20 bg-[#EFEFE3] px-2.5 py-1 text-[#B21236] shadow-[0_6px_18px_rgba(96,21,13,0.18)] transition-transform duration-150 hover:rotate-0 whitespace-nowrap shrink-0 sm:px-3.5 sm:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
        >
          <img
            src="/images/WhatsApp_Image_2026-12-07_at_11.59.14_AM_53e6f24c.jpeg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="h-7 w-7 rounded-full object-cover ring-1 ring-[#FEB914] sm:h-8 sm:w-8"
          />
          <span className="font-title text-sm font-black uppercase tracking-tight sm:text-lg">
            RJ19 Bakes
          </span>
        </a>

        {/* Zone 2: Center single-line navigation pill */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden items-center gap-6 rounded-full border-2 border-[#EFEFE3]/40 bg-[#B21236]/95 px-6 py-2 text-[#EFEFE3] shadow-[0_8px_22px_rgba(96,21,13,0.22)] backdrop-blur-sm md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-title text-xs font-extrabold uppercase tracking-[0.08em] text-[#EFEFE3] underline-offset-4 transition-colors duration-150 hover:text-[#FEB914] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FEB914]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Cream pill primary Order Bag action + mobile toggle */}
        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open order bag, ${bagCount} items`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-[#B21236]/15 bg-[#EFEFE3] px-3 py-1.5 font-title text-[11px] font-black uppercase tracking-[0.04em] text-[#B21236] shadow-[0_6px_18px_rgba(96,21,13,0.18)] transition-colors duration-150 hover:bg-[#FEB914] hover:text-[#60150D] whitespace-nowrap shrink-0 sm:min-h-[42px] sm:gap-2 sm:px-5 sm:py-2 sm:text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="tabular-nums">
              <span className="hidden sm:inline">Order </span>Bag ({bagCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-2 border-[#EFEFE3]/40 bg-[#B21236] text-[#EFEFE3] shadow-md md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto mx-3 rounded-2xl border-2 border-[#FEB914] bg-[#B21236] px-4 py-3 text-[#EFEFE3] shadow-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center font-title text-sm font-extrabold uppercase tracking-[0.06em] text-[#EFEFE3] hover:text-[#FEB914]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
