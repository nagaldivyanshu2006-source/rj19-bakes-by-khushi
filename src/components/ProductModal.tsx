import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BakeryProduct, WeightOption } from '../data/products';
import { calculateUnitPrice, formatInr } from '../utils/orderMath';

interface ProductModalProps {
  product: BakeryProduct | null;
  onClose: () => void;
  onAddToBag: (
    product: BakeryProduct,
    weight: WeightOption,
    inscription: string,
    quantity: number
  ) => void;
}

export function ProductModal({ product, onClose, onAddToBag }: ProductModalProps) {
  const [selectedWeight, setSelectedWeight] = useState<WeightOption>('0.5 kg');
  const [inscription, setInscription] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedWeight(product.defaultWeight);
      setInscription('');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const unitPrice = calculateUnitPrice(product.basePriceInr, selectedWeight, product.defaultWeight);
  const lineTotal = unitPrice * quantity;
  const allowsInscription =
    product.availableWeights.includes('1 kg') || product.category === 'Bento Cakes';

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onAddToBag(product, selectedWeight, inscription, quantity);
    onClose();
  };

  const imgPositionClass =
    product.imageFocus === 'bottom' ? 'object-bottom scale-[1.12] origin-bottom' : 'object-center';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-product-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border-4 border-[#FEB914] bg-[#EFEFE3] text-[#60150D] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product customization modal"
          className="absolute right-4 top-4 z-10 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-2 border-[#B21236]/25 bg-white text-[#B21236] hover:border-[#B21236] hover:bg-[#FEB914] hover:text-[#60150D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="bg-[#EDEAE0] md:col-span-5">
            <div className="relative aspect-[4/3] h-full w-full overflow-hidden md:aspect-auto md:min-h-[380px]">
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${imgPositionClass}`}
              />
              <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#B21236] px-2.5 py-1 font-title text-[10px] font-extrabold uppercase tracking-wider text-[#EFEFE3] shadow">
                Fresh Bake
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col justify-between p-6 md:col-span-7">
            <div>
              <p className="font-title text-xs font-extrabold uppercase tracking-[0.1em] text-[#F03812]">
                {product.category} <span aria-hidden="true">·</span> Baked Fresh by Khushi
              </p>
              <h2
                id="modal-product-title"
                className="font-title mt-1.5 pr-10 text-2xl font-black uppercase tracking-tight text-[#B21236]"
              >
                {product.name}
              </h2>
              <p className="mt-2 font-cond text-3xl font-extrabold text-[#60150D] tabular-nums">
                {formatInr(unitPrice)}
                <span className="ml-2 font-sans text-xs font-semibold text-[#60150D]/75">
                  for {selectedWeight}
                </span>
              </p>

              {product.category === 'Cookies' && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#B21236]/20 bg-[#FEB914]/20 px-3 py-1 text-xs font-bold text-[#60150D]">
                  <span className="font-title text-[10px] font-extrabold uppercase text-[#B21236]">Base Pack:</span> 300g packet (also available in 500g &amp; 1kg)
                </div>
              )}

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#60150D]/90">
                {product.description}
              </p>

              <ul className="mt-4 space-y-1 text-xs font-semibold text-[#60150D]/80">
                {product.highlights?.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>

              <div className="mt-5 border-t-2 border-[#B21236]/15 pt-4">
                <span className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]">
                  Select Size / Portion
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.availableWeights.map((weight) => {
                    const active = selectedWeight === weight;
                    return (
                      <button
                        key={weight}
                        type="button"
                        onClick={() => setSelectedWeight(weight)}
                        className={`min-h-[40px] rounded-full border-2 px-4 py-1.5 font-title text-xs font-extrabold uppercase transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#B21236] bg-[#B21236] text-[#EFEFE3]'
                            : 'border-[#B21236]/25 bg-white text-[#60150D] hover:border-[#B21236]'
                        }`}
                      >
                        {weight}
                      </button>
                    );
                  })}
                </div>
              </div>


              {allowsInscription && (
                <div className="mt-4">
                  <label
                    htmlFor="cake-inscription"
                    className="block font-title text-xs font-extrabold uppercase tracking-wide text-[#60150D]"
                  >
                    Cake Message (Optional)
                  </label>
                  <input
                    id="cake-inscription"
                    type="text"
                    maxLength={40}
                    value={inscription}
                    onChange={(e) => setInscription(e.target.value)}
                    placeholder={
                      product.category === 'Bento Cakes'
                        ? 'e.g., Happy Birthday Bestie!'
                        : 'e.g., Happy 1st Birthday!'
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border-2 border-[#B21236]/25 bg-white px-3.5 py-2 text-sm font-medium text-[#60150D] placeholder:text-[#60150D]/45 focus:border-[#B21236] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#B21236]/15 pt-5">
              <div className="inline-flex items-center rounded-full border-2 border-[#B21236]/25 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center text-[#B21236]"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-extrabold text-[#60150D] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center text-[#B21236]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-full border-b-4 border-[#60150D] bg-[#B21236] px-6 py-2.5 font-title text-xs font-black uppercase tracking-[0.06em] text-[#EFEFE3] transition-all duration-150 hover:bg-[#7C1820] active:translate-y-0.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
              >
                Add to Order Bag · {formatInr(lineTotal)}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
