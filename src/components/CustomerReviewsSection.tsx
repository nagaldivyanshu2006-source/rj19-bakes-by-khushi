import {
  CheckCircle2,
  ChevronRight,
  Filter,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { CUSTOMER_REVIEWS, CustomerReview } from '../data/reviews';

const CATEGORIES = [
  { id: 'all', label: 'All Reviews', count: 28 },
  { id: 'custom-designer', label: 'Custom & Designer', count: 6 },
  { id: 'birthday-anniversary', label: 'Birthday & Anniversary', count: 6 },
  { id: 'cookies-tea', label: 'Cookies & Chai Time', count: 10 },
  { id: 'signature-fusion', label: 'Fusion & Signature', count: 6 },
] as const;

export function CustomerReviewsSection() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReview, setSelectedReview] = useState<CustomerReview | null>(null);
  const [showAll, setShowAll] = useState(false);
  const searchInputId = useId();

  // Filter reviews
  const filteredReviews = useMemo(() => {
    return CUSTOMER_REVIEWS.filter((rev) => {
      const matchesCategory =
        activeCategory === 'all' || rev.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        rev.comment.toLowerCase().includes(q) ||
        rev.itemMentioned?.toLowerCase().includes(q) ||
        rev.occasionTag?.toLowerCase().includes(q) ||
        rev.badge?.toLowerCase().includes(q) ||
        rev.highlightPhrase?.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Gallery cards (those with customer cake images)
  const imageReviews = useMemo(() => {
    return CUSTOMER_REVIEWS.filter(
      (r) => Boolean(r.image && (r.category === 'custom-designer' || r.category === 'birthday-anniversary'))
    );
  }, []);

  const displayedReviews = showAll ? filteredReviews : filteredReviews.slice(0, 9);

  return (
    <section
      id="reviews"
      aria-label="Customer Reviews and Celebration Cake Showcase"
      className="scroll-mt-20 border-t-2 border-[#B21236]/15 bg-[#EFEFE3] px-4 py-16 text-[#60150D] sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#B21236]/20 bg-[#FEB914] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#60150D] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Real Customer Feedback · Surat Celebrations</span>
            </div>

            <h2 className="mt-4 font-title text-3xl font-black uppercase tracking-tight text-[#B21236] sm:text-5xl">
              Dil Se Reviews
            </h2>
            <p className="mt-2 max-w-2xl text-base font-medium leading-relaxed text-[#60150D]/85 sm:text-lg">
              Read authentic feedback in Hinglish from families across Surat who trusted
              RJ19 Bakes for first birthdays, milestone anniversaries, festival hampers, and daily tea-time cookies.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-2xl border-2 border-[#B21236]/20 bg-[#EDEAE0] px-4 py-2.5 shadow-sm">
              <div className="flex items-center text-[#FEB914]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <span className="font-title text-sm font-black text-[#60150D]">
                4.98 / 5.0 Rating
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border-2 border-[#2C9FA2]/30 bg-[#EDEAE0] px-4 py-2.5 shadow-sm text-[#2C9FA2]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span className="font-title text-sm font-black text-[#60150D]">
                100% Eggless & Fresh
              </span>
            </div>
          </div>
        </div>

        {/* Real Customer Cake Photos Showcase Strip */}
        <div className="mt-12">
          <div className="flex items-center justify-between pb-3">
            <h3 className="font-title text-sm font-black uppercase tracking-wider text-[#B21236]">
              Customer Celebration Cakes Gallery · Click any photo to view story
            </h3>
            <span className="text-xs font-bold text-[#60150D]/70">
              {imageReviews.length} Custom Customer Bakes
            </span>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-[#B21236]/20">
            {imageReviews.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedReview(item)}
                className="group relative flex-none snap-start overflow-hidden rounded-2xl border-2 border-[#B21236]/20 bg-[#EDEAE0] p-2 text-left shadow-md transition-all duration-200 hover:-translate-y-1 hover:border-[#FEB914] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
                style={{ width: '220px' }}
                aria-label={`View customer review for ${item.itemMentioned}`}
              >
                <div className="aspect-square w-full overflow-hidden rounded-xl bg-white/60">
                  <img
                    src={item.image}
                    alt={item.imageAlt || item.itemMentioned}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="mt-2 px-1">
                  <p className="line-clamp-1 font-title text-xs font-black uppercase text-[#B21236]">
                    {item.occasionTag}
                  </p>
                  <p className="line-clamp-1 text-[11px] font-semibold text-[#60150D]">
                    {item.itemMentioned}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[10px] font-bold text-[#60150D]/75">
                    <span className="flex items-center gap-0.5 text-[#FEB914]">
                      <Star className="h-3 w-3 fill-current" aria-hidden="true" /> 5.0
                    </span>
                    <span className="text-[#2C9FA2]">Click to read</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Filter Tabs and Search Bar */}
        <div className="mt-10 flex flex-col gap-4 border-y-2 border-[#B21236]/15 py-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#60150D]/70">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Filter:
            </span>
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setShowAll(false);
                  }}
                  className={`rounded-full border-2 px-3.5 py-1.5 font-title text-xs font-black uppercase tracking-tight transition-all duration-150 ${
                    active
                      ? 'border-[#B21236] bg-[#B21236] text-[#EFEFE3] shadow-md -translate-y-0.5'
                      : 'border-[#B21236]/20 bg-[#EDEAE0] text-[#60150D] hover:border-[#B21236]/50 hover:bg-[#EFEFE3]'
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <label htmlFor={searchInputId} className="sr-only">
              Search reviews
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#60150D]/50"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAll(false);
              }}
              placeholder="Search by flavor, event, cookie..."
              className="w-full rounded-full border-2 border-[#B21236]/20 bg-[#EDEAE0] py-2 pl-9 pr-8 text-xs font-semibold text-[#60150D] placeholder-[#60150D]/50 transition-colors focus:border-[#B21236] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#60150D]/60 hover:text-[#60150D]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="mt-8">
          {displayedReviews.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-[#B21236]/30 bg-[#EDEAE0] p-12 text-center">
              <p className="font-title text-lg font-black uppercase text-[#B21236]">
                Koi review nahi mila matching &quot;{searchQuery}&quot;
              </p>
              <p className="mt-1 text-sm text-[#60150D]/80">
                Search query clear karein ya koi dusra category select karein.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 rounded-full border-2 border-[#B21236] bg-[#B21236] px-5 py-2 font-title text-xs font-black uppercase tracking-wider text-[#EFEFE3] hover:bg-[#60150D]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="flex flex-col justify-between rounded-3xl border-2 border-[#B21236]/15 bg-[#EDEAE0] p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#B21236]/40 hover:shadow-lg"
                >
                  <div>
                    {/* Top Row: Occasion Tag & 5 Stars */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block rounded-full bg-[#FEB914]/30 px-3 py-1 font-title text-[11px] font-black uppercase tracking-wider text-[#60150D]">
                        {rev.occasionTag}
                      </span>
                      <div className="flex items-center text-[#FEB914]" aria-label="5 out of 5 stars">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                    </div>

                    {/* Highlight Pill Banner */}
                    <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg border border-[#B21236]/20 bg-white/70 px-2.5 py-1 text-xs font-black text-[#B21236]">
                      <Heart className="h-3 w-3 fill-current text-[#B21236]" aria-hidden="true" />
                      <span>&quot;{rev.highlightPhrase}&quot;</span>
                    </div>

                    {/* Hinglish Comment */}
                    <p className="mt-3.5 text-sm font-medium leading-relaxed text-[#60150D]/90">
                      &quot;{rev.comment}&quot;
                    </p>
                  </div>

                  {/* Bottom Footer Details */}
                  <div className="mt-6 border-t border-[#B21236]/15 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-title text-xs font-black uppercase tracking-tight text-[#B21236]">
                          {rev.itemMentioned}
                        </p>
                        <p className="text-[11px] font-semibold text-[#60150D]/70">
                          {rev.badge} · {rev.dateTag}
                        </p>
                      </div>

                      {rev.image && (
                        <button
                          type="button"
                          onClick={() => setSelectedReview(rev)}
                          className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 border-[#FEB914] shadow-sm hover:ring-2 hover:ring-[#B21236]"
                          title="Click to view customer cake photo"
                          aria-label={`View photo of ${rev.itemMentioned}`}
                        >
                          <img
                            src={rev.image}
                            alt=""
                            aria-hidden="true"
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-110"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                            <ImageIcon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {filteredReviews.length > 9 && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#B21236] bg-[#EFEFE3] px-7 py-3 font-title text-xs font-black uppercase tracking-wider text-[#B21236] shadow-md transition-all duration-150 hover:bg-[#B21236] hover:text-[#EFEFE3] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FEB914]"
              >
                <span>
                  {showAll
                    ? `Show Less (Currently viewing all ${filteredReviews.length})`
                    : `View All ${filteredReviews.length} Reviews`}
                </span>
                <ChevronRight
                  className={`h-4 w-4 transition-transform duration-200 ${
                    showAll ? '-rotate-90' : 'rotate-90'
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Call to Action for Custom Orders */}
        <div className="mt-16 rounded-3xl border-2 border-[#B21236]/20 bg-[#EDEAE0] p-6 shadow-lg sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="font-title text-xs font-black uppercase tracking-wider text-[#2C9FA2]">
                Custom Celebration Orders Open
              </span>
              <h3 className="mt-1 font-title text-2xl font-black uppercase tracking-tight text-[#B21236] sm:text-3xl">
                Aapka Apna Custom Cake Design Karwana Chahte Hain?
              </h3>
              <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-[#60150D]/85">
                Share any Pinterest photo, theme, or flavor craving with Khushi. Every cake is 100% pure veg,
                freshly baked after order, and delivered carefully anywhere in Surat.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://wa.me/916376660957?text=Hi%20Khushi!%20Maine%20aapke%20website%20par%20reviews%20dekhe.%20Mujhe%20apne%20event%20ke%20liye%20custom%20cake%20order%20karna%20hai."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border-2 border-[#25D366] bg-[#25D366] px-6 py-2.5 font-title text-xs font-black uppercase tracking-wider text-white shadow-md transition-all duration-150 hover:bg-[#128C7E] hover:-translate-y-0.5"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Khushi · 6376660957</span>
              </a>

              <a
                href="#menu"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border-2 border-[#B21236] bg-[#EFEFE3] px-6 py-2.5 font-title text-xs font-black uppercase tracking-wider text-[#B21236] shadow-sm transition-all duration-150 hover:bg-[#B21236] hover:text-[#EFEFE3]"
              >
                <span>Browse Full Menu</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Photo + Full Review */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-review-title"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#FEB914] bg-[#EFEFE3] shadow-2xl md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedReview(null)}
              className="absolute right-3.5 top-3.5 z-10 rounded-full border-2 border-[#B21236]/20 bg-white/90 p-2 text-[#60150D] shadow-md transition-colors hover:bg-[#B21236] hover:text-white"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Left: Cake Image */}
            <div className="relative flex aspect-square w-full items-center justify-center bg-[#EDEAE0] md:w-1/2">
              <img
                src={selectedReview.image}
                alt={selectedReview.imageAlt || selectedReview.itemMentioned}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Right: Review Details */}
            <div className="flex flex-1 flex-col justify-between overflow-y-auto p-6 md:p-8">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FEB914] px-3 py-1 font-title text-xs font-black uppercase tracking-wider text-[#60150D]">
                    {selectedReview.occasionTag}
                  </span>
                  <div className="flex items-center text-[#FEB914]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                </div>

                <h4
                  id="modal-review-title"
                  className="mt-3 font-title text-xl font-black uppercase tracking-tight text-[#B21236]"
                >
                  {selectedReview.itemMentioned}
                </h4>

                <div className="mt-2 text-xs font-bold text-[#60150D]/70">
                  {selectedReview.badge} · {selectedReview.dateTag}
                </div>

                <div className="mt-4 rounded-xl border border-[#B21236]/20 bg-white/70 p-3 font-title text-xs font-black text-[#B21236]">
                  &quot;{selectedReview.highlightPhrase}&quot;
                </div>

                <p className="mt-4 text-sm font-medium leading-relaxed text-[#60150D]/90">
                  &quot;{selectedReview.comment}&quot;
                </p>
              </div>

              <div className="mt-8 border-t border-[#B21236]/15 pt-4">
                <a
                  href={`https://wa.me/916376660957?text=${encodeURIComponent(
                    `Hi Khushi! Maine aapke website par "${selectedReview.itemMentioned}" dekha. Mujhe bhi aisa cake order karna hai!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#25D366] bg-[#25D366] py-3 font-title text-xs font-black uppercase tracking-wider text-white shadow-md transition-all hover:bg-[#128C7E]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Order Similar Cake on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
