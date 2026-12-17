import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { BakeryProduct, ProductCategory } from '../data/products';
import { filterProducts, formatInr } from '../utils/orderMath';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductCatalogProps {
  products: BakeryProduct[];
  onSelectProduct: (product: BakeryProduct) => void;
  onQuickAdd: (product: BakeryProduct) => void;
  recentlyAddedId: string | null;
}

const CATEGORIES: Array<ProductCategory | 'All Bakes'> = [
  'All Bakes',
  'Signature Cakes',
  'Premium Cakes',
  'Bento Cakes',
  'Cookies',
  'Fruit & Fusion',
];

function CakeVisual({ product }: { product: BakeryProduct }) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#EFEFE3] p-6 text-center">
        <span className="font-title text-lg font-extrabold uppercase text-[#B21236]">
          {product.name}
        </span>
        <span className="mt-1 text-xs font-semibold text-[#60150D]">{product.category}</span>
      </div>
    );
  }

  const positionClass =
    product.imageFocus === 'bottom'
      ? 'object-bottom scale-[1.12] origin-bottom group-hover:scale-[1.15]'
      : 'object-center group-hover:scale-[1.04]';

  return (
    <img
      src={product.image}
      alt={product.name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`block h-full w-full object-cover transition-transform duration-200 ease-out ${positionClass}`}
    />
  );
}

export function ProductCatalog({
  products,
  onSelectProduct,
  onQuickAdd,
  recentlyAddedId,
}: ProductCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'All Bakes'>('All Bakes');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = filterProducts(products, activeCategory, searchQuery);

  return (
    <section
      id="menu"
      className="scroll-mt-20 bg-[#EDEAE0] px-4 py-16 text-[#60150D] sm:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#F03812] sm:text-sm">
              KHUSHI’S HANDCRAFTED &amp; JUSTBAKE INSPIRED CAKE MENU
            </p>
            <h2
              className="font-title mt-2 text-4xl font-black uppercase leading-[0.94] tracking-tight text-[#B21236] drop-shadow-[0_3px_0_#D8CEBC] sm:text-6xl"
              style={{ textWrap: 'balance' }}
            >
              MUCHO
              <br />
              DELICIOUS.
            </h2>
            <p className="mt-3 max-w-[62ch] text-base font-medium leading-relaxed text-[#60150D]">
              Explore {products.length} handcrafted creations—including Ferrero Rocher, Red
              Velvet Cream, Royal Rasmalai, Lotus Biscoff, mini Bento lunchbox cakes, and fresh
              artisan cookies, all 100% Pure Veg &amp; eggless-friendly.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="menu-search" className="sr-only">
              Search cakes and bakes
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B21236]"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cakes, bento, cookies..."
                className="min-h-[44px] w-full rounded-full border-2 border-[#B21236]/25 bg-[#EFEFE3] pl-10 pr-4 text-sm font-semibold text-[#60150D] shadow-sm placeholder:text-[#60150D]/55 focus:border-[#B21236] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b-2 border-[#B21236]/15 pb-5">
          <span className="mr-1 inline-flex items-center gap-1.5 font-title text-xs font-extrabold uppercase tracking-[0.06em] text-[#60150D]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#F03812]" aria-hidden="true" />
            Filter:
          </span>
          <div role="tablist" aria-label="Product categories" className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[40px] rounded-full border-b-2 px-4 py-2 font-title text-xs font-extrabold uppercase tracking-[0.04em] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236] ${
                    isSelected
                      ? 'border-[#7C1820] bg-[#B21236] text-[#EFEFE3] shadow-md'
                      : 'border-[#D4CCB8] bg-[#EFEFE3] text-[#60150D] hover:border-[#C78300] hover:bg-[#FEB914]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
          <span className="ml-auto font-title text-xs font-bold uppercase tracking-[0.06em] text-[#60150D] tabular-nums">
            Showing {filtered.length} of {products.length} bakes
          </span>
        </div>

        {activeCategory === 'Cookies' && (
          <div className="mt-8 rounded-2xl border-2 border-[#B21236]/20 bg-[#FEB914]/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#B21236] text-[#EFEFE3] font-title font-black text-sm shadow">
                300g
              </div>
              <div>
                <p className="font-title text-sm font-black uppercase text-[#B21236]">
                  All Cookie Prices Mentioned for 300gm Packets (₹160 – ₹260)
                </p>
                <p className="text-xs font-medium text-[#60150D]/85">
                  100% Pure Veg &amp; Eggless tea-time cookies, baked fresh in small batches. Also available in 500g and 1kg family packs.
                </p>
              </div>
            </div>
            <div className="font-title text-xs font-extrabold uppercase tracking-wider text-[#B21236] shrink-0 bg-white/80 rounded-full px-4 py-2 border border-[#B21236]/20 text-center shadow-xs">
              Price Range: ₹160 - ₹260 / 300gm
            </div>
          </div>
        )}

        {/* 3D Numbered Editorial Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border-2 border-[#B21236]/20 border-b-[6px] bg-[#EFEFE3] p-10 text-center shadow-lg">
            <p className="font-title text-2xl font-black uppercase text-[#B21236]">
              No matching cakes found
            </p>
            <p className="mt-1 text-sm font-medium text-[#60150D]">
              Try clearing your search or choosing another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All Bakes');
                setSearchQuery('');
              }}
              className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-[#B21236] px-6 py-2 font-title text-xs font-extrabold uppercase tracking-[0.06em] text-[#EFEFE3] hover:bg-[#7C1820]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="mt-12 grid grid-cols-1 gap-x-7 gap-y-12 pb-8 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((product, idx) => {
              const isJustAdded = recentlyAddedId === product.id;
              const numLabel = String(idx + 1).padStart(2, '0');
              const staggerClass = idx % 3 === 1 ? 'lg:translate-y-5' : '';

              return (
                <Tilt3DCard key={product.id} className={staggerClass} intensity={7}>
                  <article className="group relative flex h-full flex-col rounded-2xl border-2 border-white border-b-[7px] border-r-[4px] border-b-[#CFC6B3] border-r-[#DED7C7] bg-[#EFEFE3] p-3 shadow-[0_20px_38px_rgba(96,21,13,0.16)] transition-shadow duration-200 hover:shadow-[0_28px_50px_rgba(96,21,13,0.22)]">
                    {/* Floating 3D Extruded Vermilion #F03812 index number */}
                    <span
                      aria-hidden="true"
                      className="text-3d-number pointer-events-none absolute -top-5 right-3 z-20 font-cond text-5xl font-extrabold leading-none text-[#F03812] tabular-nums"
                    >
                      {numLabel}
                    </span>

                    {/* Use block div frame around button so aspect-[4/3] never collapses or tears */}
                    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[#EDEAE0] shadow-inner">
                      <button
                        type="button"
                        data-cursor="cake"
                        onClick={() => onSelectProduct(product)}
                        aria-label={`View details and customize ${product.name}`}
                        className="block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
                      >
                        <CakeVisual product={product} />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                        />
                        <span className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 font-cond text-2xl font-extrabold uppercase leading-none tracking-tight text-white drop-shadow">
                          {product.name}
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-4">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#60150D]/75">
                        <span className="uppercase tracking-[0.06em]">
                          {product.category} <span aria-hidden="true">·</span>{' '}
                          {product.defaultWeight}
                        </span>
                        {product.featuredTag && (
                          <span className="font-extrabold uppercase text-[#B21236] whitespace-nowrap shrink-0">
                            {product.featuredTag}
                          </span>
                        )}
                      </div>

                      <h3 className="font-title mt-1.5 text-lg font-extrabold text-[#60150D]">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:text-[#B21236] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p className="mt-1 flex-1 text-sm font-medium leading-relaxed text-[#60150D]/85">
                        {product.shortNote}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-[#B21236]/15 pt-3.5">
                        <div>
                          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#60150D]/65">
                            {product.category === 'Cookies' ? 'Per 300g packet' : 'Starting at'}
                          </span>
                          <div className="flex items-baseline gap-1">
                            <span className="font-cond text-2xl font-extrabold leading-none text-[#B21236] tabular-nums">
                              {formatInr(product.basePriceInr)}
                            </span>
                            {product.category === 'Cookies' && (
                              <span className="text-xs font-bold text-[#60150D]/75">/ 300g packet</span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            aria-label={`Customize ${product.name}`}
                            className="min-h-[40px] rounded-full border-2 border-[#B21236] bg-transparent px-3.5 py-2 font-title text-xs font-extrabold uppercase text-[#B21236] transition-colors duration-150 hover:border-[#FEB914] hover:bg-[#FEB914] hover:text-[#60150D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
                          >
                            Customize
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickAdd(product)}
                            aria-label={`Add ${product.name} to order bag`}
                            className="min-h-[40px] rounded-full border-b-2 border-[#6E0D22] bg-[#B21236] px-4 py-2 font-title text-xs font-extrabold uppercase text-[#EFEFE3] transition-colors duration-150 hover:bg-[#7C1820] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
                          >
                            {isJustAdded ? 'Added!' : 'Add to Bag'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Tilt3DCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
