import { useState } from 'react';
import { BakeryProduct } from '../data/products';
import { formatInr } from '../utils/orderMath';
import { WaveDivider } from './WaveDivider';

interface FlavorWallSectionProps {
  products: BakeryProduct[];
  onSelectProduct: (product: BakeryProduct) => void;
}

export function FlavorWallSection({ products, onSelectProduct }: FlavorWallSectionProps) {
  const rowOne = products.slice(0, 6);
  const rowTwo = products.slice(6, 12);
  const rowThree = products.slice(12, 18);
  const [hoveredProduct, setHoveredProduct] = useState<BakeryProduct>(
    products.find((p) => p.id === 'rocher-hazelnut-cake') ?? products[1] ?? products[0]
  );

  return (
    <>
      <WaveDivider topColor="#EDEAE0" bottomColor="#B21236" />

      {/* Crimson Flavor Wall */}
      <section className="overflow-hidden bg-[#B21236] px-4 py-16 text-[#EFEFE3] sm:px-8 lg:py-24">
        <div className="mx-auto max-w-[1320px] text-center">
          <p className="font-title text-xs font-extrabold uppercase tracking-[0.16em] text-[#FEB914] sm:text-sm">
            HOVER OR CLICK ANY CREATION TO CUSTOMIZE
          </p>
          <h2
            className="font-title text-3d-hero mx-auto mt-2 max-w-4xl text-3xl font-black uppercase leading-[0.98] tracking-tight text-[#EFEFE3] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            {products.length} HANDCRAFTED BAKES, ONE PROMISE :
          </h2>
        </div>

        {/* Interactive live Polaroid spotlight card above the ribbons */}
        <div className="mx-auto mt-8 flex justify-center">
          <button
            type="button"
            data-cursor="cake"
            onClick={() => onSelectProduct(hoveredProduct)}
            className="group flex items-center gap-4 rounded-2xl border-2 border-[#FEB914] border-b-[6px] border-b-[#C68904] bg-[#EFEFE3] p-2.5 pr-5 text-left text-[#60150D] shadow-[0_20px_42px_rgba(45,6,4,0.48)] transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
          >
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[#EDEAE0] shadow-inner">
              <img
                src={hoveredProduct.image}
                alt={hoveredProduct.name}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${
                  hoveredProduct.imageFocus === 'bottom'
                    ? 'object-bottom scale-[1.12] origin-bottom'
                    : 'object-center'
                }`}
              />
            </div>
            <div>
              <span className="block font-title text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#F03812]">
                {hoveredProduct.category} · Click to Customize
              </span>
              <span className="block font-cond text-2xl font-extrabold uppercase leading-none text-[#B21236]">
                {hoveredProduct.name}
              </span>
              <span className="mt-1 block font-title text-xs font-bold text-[#60150D] tabular-nums">
                From {formatInr(hoveredProduct.basePriceInr)} · {hoveredProduct.defaultWeight}
              </span>
            </div>
          </button>
        </div>

        {/* Three tilted display flavor ribbons */}
        <div className="mx-auto mt-10 max-w-[1360px] space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 -rotate-1">
            {rowOne.map((product, idx) => {
              const isFocused = hoveredProduct.id === product.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => setHoveredProduct(product)}
                  onFocus={() => setHoveredProduct(product)}
                  onClick={() => onSelectProduct(product)}
                  className={`font-cond text-2xl font-extrabold uppercase tracking-tight transition-all duration-150 hover:scale-105 hover:text-[#FEB914] sm:text-4xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FEB914] ${
                    isFocused
                      ? 'scale-105 text-[#FEB914]'
                      : idx % 2 === 0
                        ? 'text-[#EFEFE3]'
                        : 'text-[#EFEFE3]/70'
                  }`}
                >
                  {product.name.replace(/ Cake$/i, '')}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rotate-1">
            {rowTwo.map((product, idx) => {
              const isFocused = hoveredProduct.id === product.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => setHoveredProduct(product)}
                  onFocus={() => setHoveredProduct(product)}
                  onClick={() => onSelectProduct(product)}
                  className={`font-cond text-2xl font-extrabold uppercase tracking-tight transition-all duration-150 hover:scale-105 hover:text-[#FEB914] sm:text-4xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FEB914] ${
                    isFocused
                      ? 'scale-105 text-[#FEB914]'
                      : idx % 2 === 1
                        ? 'text-[#EFEFE3]'
                        : 'text-[#EFEFE3]/70'
                  }`}
                >
                  {product.name.replace(/ Cake$/i, '')}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 -rotate-[0.6deg]">
            {rowThree.map((product, idx) => {
              const isFocused = hoveredProduct.id === product.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => setHoveredProduct(product)}
                  onFocus={() => setHoveredProduct(product)}
                  onClick={() => onSelectProduct(product)}
                  className={`font-cond text-2xl font-extrabold uppercase tracking-tight transition-all duration-150 hover:scale-105 hover:text-[#FEB914] sm:text-4xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FEB914] ${
                    isFocused
                      ? 'scale-105 text-[#FEB914]'
                      : idx % 2 === 0
                        ? 'text-[#EFEFE3]'
                        : 'text-[#EFEFE3]/70'
                  }`}
                >
                  {product.name.replace(/ Cake$/i, '')}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-[1100px] flex-wrap items-baseline justify-center gap-4 text-center">
          <span className="text-3d-gold font-cond text-4xl font-extrabold uppercase text-[#FEB914] sm:text-6xl">
            ¡TASTE THE LOVE!
          </span>
          <span className="text-base font-medium text-[#EFEFE3]/90 sm:text-lg">
            100% Pure Veg · Eggless cakes, Bento boxes &amp; Artisan Cookies baked fresh by Khushi.
          </span>
        </div>
      </section>

      <WaveDivider topColor="#B21236" bottomColor="#EDEAE0" />
    </>
  );
}
