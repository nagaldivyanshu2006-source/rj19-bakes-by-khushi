import { ArrowUpRight, ExternalLink, Instagram, Mail, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { BUSINESS_INFO } from '../data/businessInfo';
import { BRAND_VALUES } from '../data/story';
import { KitchenLocationMap } from './KitchenLocationMap';
import { WaveDivider } from './WaveDivider';

interface ClassInterestSubmission {
  name: string;
  contact: string;
  experience: string;
  submittedAt: string;
}

interface ValuesAndScheduleProps {
  onOpenBag: () => void;
}

export function ValuesAndSchedule({ onOpenBag }: ValuesAndScheduleProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [experience, setExperience] = useState('Complete Beginner');
  const [formError, setFormError] = useState('');
  const [savedInterest, setSavedInterest] = useState<ClassInterestSubmission | null>(() => {
    try {
      const raw = localStorage.getItem('rj19_class_interest');
      return raw ? (JSON.parse(raw) as ClassInterestSubmission) : null;
    } catch {
      return null;
    }
  });

  const handleClassSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || contact.trim().length < 5) {
      setFormError('Please enter your name and a valid phone number or email.');
      return;
    }
    setFormError('');
    const record: ClassInterestSubmission = {
      name: name.trim(),
      contact: contact.trim(),
      experience,
      submittedAt: new Date().toLocaleDateString('en-IN'),
    };
    try {
      localStorage.setItem('rj19_class_interest', JSON.stringify(record));
    } catch {
      // Ignore storage errors
    }
    setSavedInterest(record);
    setName('');
    setContact('');
  };

  return (
    <>
      {/* Section 7: Brand Values, 1-2-3 Ordering Flow & Women's Baking Classes on Cream Paper */}
      <section
        id="values"
        className="scroll-mt-20 overflow-x-clip bg-[#EDEAE0] px-4 py-16 text-[#60150D] sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-[1320px]">
          <div className="text-center">
            <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#F03812] sm:text-sm">
              WHAT RJ19 BAKES STANDS FOR
            </p>
            <h2
              className="font-title mt-2 text-3xl font-black uppercase tracking-tight text-[#B21236] sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              A LITTLE HEART, <br />
              A LOT OF LOVE.
            </h2>
          </div>

          {/* 5 Core Values Cards */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BRAND_VALUES.map((val, idx) => (
              <div
                key={val.title}
                className="flex flex-col justify-between rounded-2xl border-2 border-[#B21236]/20 border-b-[6px] border-b-[#B21236]/35 bg-[#EFEFE3] p-5 shadow-[0_10px_22px_rgba(96,21,13,0.08)] transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="font-cond text-3xl font-extrabold text-[#F03812] tabular-nums">
                  0{idx + 1}
                </span>
                <div className="mt-3">
                  <p className="font-title text-sm font-extrabold uppercase text-[#B21236]">
                    {val.title}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-snug text-[#60150D]">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* 1 · 2 · 3 Ordering Flow */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 border-y-2 border-[#B21236]/15 py-8">
            {[
              { n: '1', text: 'Pick your cake & size' },
              { n: '2', text: 'Add your custom message' },
              { n: '3', text: 'Freshly baked for you' },
            ].map((step) => (
              <div key={step.n} className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border-b-4 border-[#B21236] bg-[#F03812] font-cond text-2xl font-extrabold text-[#EFEFE3] shadow-[0_6px_14px_rgba(96,21,13,0.18)]">
                  {step.n}
                </span>
                <span className="font-title text-sm font-extrabold uppercase tracking-[0.04em] text-[#60150D] sm:text-base">
                  {step.text}
                </span>
              </div>
            ))}
          </div>

          {/* Women's Baking Classes Community Waitlist + Polaroid Highlight */}
          <div
            id="classes"
            className="scroll-mt-24 mt-14 grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
          >
            <div className="flex flex-col items-center lg:col-span-5">
              <figure className="w-full max-w-[380px] sm:-rotate-2 rounded-2xl border-4 border-white bg-white p-3 pb-6 shadow-[0_18px_36px_rgba(96,21,13,0.16)] transition-transform duration-200 hover:rotate-0">
                <img
                  src="./download__1__33133623.jpg"
                  alt="Fresh Mix Fruit Cake handcrafted by Khushi at RJ19 Bakes"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
                <figcaption className="mt-4 text-center">
                  <span className="font-script block text-xl text-[#B21236]">
                    A Dream Bigger Than Cakes
                  </span>
                  <span className="mt-1 block text-xs font-bold uppercase tracking-[0.08em] text-[#60150D]/75">
                    Empowering Women to Bake &amp; Earn Independently
                  </span>
                </figcaption>
              </figure>
            </div>

            <div className="rounded-2xl border-2 border-[#B21236]/20 border-b-[6px] border-b-[#B21236]/35 bg-[#EFEFE3] p-6 shadow-[0_14px_30px_rgba(96,21,13,0.1)] sm:p-8 lg:col-span-7">
              <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#F03812]">
                UPCOMING COMMUNITY INITIATIVE
              </p>
              <h3 className="font-title mt-1.5 text-2xl font-black uppercase text-[#B21236] sm:text-3xl">
                HOME BAKING CLASSES FOR WOMEN
              </h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-[#60150D] sm:text-base">
                Khushi’s dream is to guide women who want to learn baking, build confidence, and
                start earning independently from home. Leave your details to join the first batch.
              </p>

              {savedInterest ? (
                <div className="mt-6 rounded-xl border-2 border-[#B21236]/25 bg-white p-5">
                  <p className="font-title text-base font-extrabold text-[#B21236]">
                    Interest Registered for {savedInterest.name}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#60150D]">
                    Level: {savedInterest.experience} · Contact: {savedInterest.contact}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('rj19_class_interest');
                      setSavedInterest(null);
                    }}
                    className="mt-3 font-title text-xs font-extrabold uppercase tracking-wide text-[#F03812] underline underline-offset-4 hover:text-[#B21236]"
                  >
                    Register another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleClassSubmit} className="mt-6 space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="class-name"
                        className="block font-title text-xs font-extrabold uppercase tracking-[0.04em] text-[#60150D]"
                      >
                        Your Name
                      </label>
                      <input
                        id="class-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Priya Rathore"
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3.5 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="class-contact"
                        className="block font-title text-xs font-extrabold uppercase tracking-[0.04em] text-[#60150D]"
                      >
                        Phone Number or Email
                      </label>
                      <input
                        id="class-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="e.g., 98765 43210"
                        className="mt-1.5 min-h-[42px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3.5 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="class-level"
                      className="block font-title text-xs font-extrabold uppercase tracking-[0.04em] text-[#60150D]"
                    >
                      Current Baking Experience
                    </label>
                    <select
                      id="class-level"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="mt-1.5 min-h-[42px] w-full rounded-xl border-2 border-[#B21236]/20 bg-white px-3.5 py-2 text-sm font-medium text-[#60150D] focus:border-[#B21236] focus:outline-none"
                    >
                      <option value="Complete Beginner">Complete Beginner</option>
                      <option value="Home Hobby Baker">Home Hobby Baker</option>
                      <option value="Starting a Small Business">Starting a Small Business</option>
                    </select>
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-bold text-[#B21236]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="min-h-[44px] w-full rounded-full bg-[#B21236] px-6 py-3 font-title text-xs font-black uppercase tracking-[0.08em] text-[#EFEFE3] shadow-sm transition-colors duration-150 hover:bg-[#7C1820] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B21236]"
                  >
                    Join Baking Class Waitlist
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="#EDEAE0" bottomColor="#FEB914" />

      {/* Section 8: Saffron Yellow Schedule Section */}
      <section className="relative overflow-hidden bg-[#FEB914] px-4 py-16 text-[#B21236] sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#F03812] sm:text-sm">
              THE HOME KITCHEN IS OPEN
            </p>
            <h2 className="font-title mt-2 text-5xl font-black uppercase leading-none tracking-tight text-[#B21236] sm:text-7xl">
              BAKING HOURS
            </h2>
            <dl className="mt-8 space-y-6">
              <div>
                <dt className="font-title text-sm font-extrabold uppercase tracking-[0.1em] text-[#60150D]">
                  MON – SAT · PICKUP &amp; DELIVERY
                </dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-3 font-cond text-4xl font-extrabold uppercase text-[#B21236] sm:text-6xl tabular-nums">
                  <span>10:00</span>
                  <span className="text-[#F03812]" aria-hidden="true">
                    →
                  </span>
                  <span>20:00</span>
                </dd>
              </div>
              <div>
                <dt className="font-title text-sm font-extrabold uppercase tracking-[0.1em] text-[#60150D]">
                  CUSTOM CAKE PRE-ORDERS
                </dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-3 font-cond text-4xl font-extrabold uppercase text-[#B21236] sm:text-6xl">
                  <span>24 HOURS</span>
                  <span className="text-[#F03812]" aria-hidden="true">
                    →
                  </span>
                  <span>AHEAD</span>
                </dd>
              </div>
            </dl>
            <p className="font-script mt-8 text-2xl text-[#B21236] sm:text-3xl">
              Baked with love, one cake at a time
            </p>
          </div>

          {/* Crimson celebration emblem circle */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex h-72 w-72 flex-col items-center justify-center rounded-full border-b-[8px] border-[#60150D] bg-[#B21236] p-8 text-center text-[#EFEFE3] ring-4 ring-[#FEB914]/70 shadow-[0_24px_48px_rgba(96,21,13,0.28)] transition-transform duration-300 hover:scale-[1.03] sm:h-80 sm:w-80">
              <svg viewBox="0 0 120 120" className="h-32 w-32" aria-hidden="true">
                <rect x="28" y="64" width="64" height="30" rx="5" fill="#EFEFE3" />
                <path
                  d="M28,68 C38,78 48,60 60,70 C72,80 82,60 92,68 L92,62 L28,62 Z"
                  fill="#FEB914"
                />
                <circle cx="46" cy="54" r="7" fill="#F03812" />
                <circle cx="60" cy="51" r="8" fill="#F03812" />
                <circle cx="74" cy="54" r="7" fill="#F03812" />
                <rect x="22" y="94" width="76" height="6" rx="3" fill="#FEB914" />
              </svg>
              <p className="font-cond mt-3 text-2xl font-extrabold uppercase tracking-wide text-[#EFEFE3]">
                100% HOME BAKED
              </p>
              <p className="mt-1 text-xs font-semibold text-[#FEB914]">
                100% Pure Veg · Custom Inscriptions
              </p>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="#FEB914" bottomColor="#2C9FA2" />

      {/* Section 9: Teal Big Logo Showcase & Direct Contact */}
      <section
        id="contact"
        className="scroll-mt-20 bg-[#2C9FA2] px-4 py-16 text-[#EFEFE3] sm:px-8 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: BIG circular crest logo */}
          <div className="flex justify-center lg:col-span-5">
            <div className="rounded-full border-b-[8px] border-[#C98807] bg-[#EFEFE3] p-3 shadow-[0_28px_64px_rgba(0,0,0,0.34)] ring-4 ring-[#FEB914] transition-transform duration-300 hover:scale-[1.03]">
              <img
                src="./WhatsApp_Image_2026-12-07_at_11.59.14_AM_53e6f24c.jpeg"
                alt="RJ19 Bakes official crest logo: Baked by Khushi, 6376660957, @rj19_bakes"
                referrerPolicy="no-referrer"
                className="h-64 w-64 rounded-full object-cover sm:h-72 sm:w-72"
              />
            </div>
          </div>

          {/* Right: Direct Orders & Contact details */}
          <div className="lg:col-span-7">
            <p className="font-title text-xs font-extrabold uppercase tracking-[0.14em] text-[#FEB914] sm:text-sm">
              ORDER YOUR NEXT CELEBRATION CAKE
            </p>
            <h2 className="font-title mt-2 text-4xl font-black uppercase leading-[0.95] tracking-tight text-[#EFEFE3] sm:text-6xl">
              ORDER FROM KHUSHI’S KITCHEN
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#EFEFE3] p-5 text-[#60150D] shadow-md">
                <p className="inline-flex items-center gap-1.5 font-title text-xs font-extrabold uppercase tracking-[0.08em] text-[#B21236]">
                  <Phone className="h-4 w-4 text-[#F03812]" aria-hidden="true" />
                  <span>WhatsApp &amp; Direct Call</span>
                </p>
                <a
                  href={`tel:${BUSINESS_INFO.phone}`}
                  className="mt-2 block font-cond text-3xl font-extrabold text-[#60150D] hover:text-[#B21236] tabular-nums"
                >
                  {BUSINESS_INFO.phone}
                </a>
                <p className="mt-1 text-xs font-semibold text-[#60150D]/75">
                  Message or call to confirm custom designs &amp; flavors ·{' '}
                  {BUSINESS_INFO.instagram}
                </p>
              </div>

              <div className="rounded-2xl bg-[#EFEFE3] p-5 text-[#60150D] shadow-md">
                <p className="inline-flex items-center gap-1.5 font-title text-xs font-extrabold uppercase tracking-[0.08em] text-[#B21236]">
                  <Mail className="h-4 w-4 text-[#F03812]" aria-hidden="true" />
                  <span>Email &amp; Instagram</span>
                </p>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="mt-2 block break-all font-cond text-2xl font-extrabold text-[#60150D] hover:text-[#B21236] sm:text-3xl"
                >
                  {BUSINESS_INFO.email}
                </a>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#60150D]/75">
                  <Instagram className="h-3.5 w-3.5 text-[#F03812]" aria-hidden="true" />
                  <span>{BUSINESS_INFO.instagram} · Daily fresh bakes &amp; updates</span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#EFEFE3] p-5 text-[#60150D] shadow-md sm:col-span-2">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-title text-xs font-extrabold uppercase tracking-[0.08em] text-[#B21236]">
                      <MapPin className="h-4 w-4 text-[#F03812]" aria-hidden="true" />
                      <span>Home Kitchen Address</span>
                    </p>
                    <p className="mt-1.5 font-title text-lg font-black text-[#60150D] sm:text-xl">
                      {BUSINESS_INFO.addressLine1}, {BUSINESS_INFO.addressLine2}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#60150D]/75">
                      Home Pickup &amp; Local Delivery across Surat (Free over ₹1,200)
                    </p>
                  </div>
                  <a
                    href={BUSINESS_INFO.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border-2 border-[#B21236] bg-white px-4 py-2 font-title text-xs font-black uppercase tracking-[0.06em] text-[#B21236] transition-colors hover:bg-[#B21236] hover:text-[#EFEFE3]"
                  >
                    <span>Directions on Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#FEB914] px-7 py-3 font-title text-xs font-black uppercase tracking-[0.08em] text-[#60150D] shadow-md transition-colors duration-150 hover:bg-[#EFEFE3] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EFEFE3]"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Open Order Bag</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EFEFE3]">
                <MapPin className="h-4 w-4 text-[#FEB914]" aria-hidden="true" />
                Palanpur, Surat (395009) · Home Pickup &amp; Local Delivery
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Google Map Embed for Home Kitchen Location */}
        <div className="mx-auto mt-12 max-w-[1320px]">
          <div className="rounded-3xl border-2 border-[#EFEFE3]/40 bg-[#EFEFE3]/10 p-3 backdrop-blur-xs sm:p-4">
            <KitchenLocationMap />
          </div>
        </div>
      </section>

      <WaveDivider topColor="#2C9FA2" bottomColor="#B21236" />
    </>
  );
}
