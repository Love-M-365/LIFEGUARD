import React, { useCallback, useEffect, useRef, useState } from 'react';

interface Poster {
  src: string;
  w: number;
  h: number;
  tag: string;
  title: string; // headline as shown on the poster (Hindi / Hinglish)
  sub: string;   // short English line
  isNew?: boolean;
}

// Order = order in the slideshow / bulletin. Add new posters to public/posters and list them here.
const POSTERS: Poster[] = [
  { src: '/posters/jeevan-dhara-2-pension.jpg', w: 960, h: 1280, tag: 'Pension', isNew: true,
    title: 'जीवन धारा-II: रिटायरमेंट के बाद गारंटीड आजीवन पेंशन', sub: 'Guaranteed lifelong pension with 11 annuity options' },
  { src: '/posters/health-shield-907.jpg', w: 1599, h: 1066, tag: 'Health', isNew: true,
    title: 'LIC Health Shield (Plan 907): सारे बेनिफिट एक ही पॉलिसी में', sub: 'Hospital cash, surgery, ICU and family cover in one plan' },
  { src: '/posters/child-education.jpg', w: 1599, h: 1066, tag: 'Child Plan', isNew: true,
    title: 'बच्चे की पढ़ाई के लिए आज से प्लानिंग करें', sub: 'KG to PG: start saving for your child\u2019s education today' },
  { src: '/posters/teen-peedhi.jpg', w: 900, h: 1600, tag: 'Family',
    title: 'तीन पीढ़ी, एक पॉलिसी', sub: 'One LIC policy that protects three generations' },
  { src: '/posters/smart-pension.jpg', w: 960, h: 1280, tag: 'Pension',
    title: 'स्मार्ट पेंशन: एक बार निवेश, ज़िंदगी भर पेंशन', sub: 'Pay once and your pension starts right away' },
  { src: '/posters/health-shield-vs-mediclaim.jpg', w: 1599, h: 1066, tag: 'Health',
    title: 'Health Shield vs Mediclaim: main difference kya hai?', sub: 'Mediclaim pays the hospital, Health Shield pays you cash' },
  { src: '/posters/jeevan-dhara-grandparents.jpg', w: 1066, h: 1599, tag: 'Family',
    title: 'अब दादा-दादी भी पोते-पोती के लिए ले सकते हैं जीवन धारा', sub: 'Grandparents can now gift Jeevan Dhara to grandchildren' },
  { src: '/posters/saat-vachan.jpg', w: 1200, h: 1600, tag: 'Marriage',
    title: 'विवाह के सात वचन और LIC के फायदे', sub: 'Seven wedding vows, seven ways LIC protects your family' },
  { src: '/posters/jeevan-dhara-2-features.jpg', w: 1200, h: 1600, tag: 'Pension',
    title: 'जीवन धारा-II के 6 बेहतरीन फीचर्स', sub: 'Joint life, top-ups and a 1 to 15 year deferment period' },
  { src: '/posters/join-lic-income.jpg', w: 1207, h: 1600, tag: 'Join LIC',
    title: 'घर बैठे इनकम चाहिए? जॉइन LIC', sub: 'Earn from home as an LIC agent' },
];

const TAG_STYLES: Record<string, string> = {
  Pension: 'bg-amber-100 text-amber-800',
  Health: 'bg-emerald-100 text-emerald-800',
  'Child Plan': 'bg-sky-100 text-sky-800',
  Family: 'bg-rose-100 text-rose-800',
  Marriage: 'bg-fuchsia-100 text-fuchsia-800',
  'Join LIC': 'bg-indigo-100 text-indigo-800',
};
const FILTERS = ['All', ...Array.from(new Set(POSTERS.map((p) => p.tag)))];
const SLIDE_MS = 6000;
const PHONE = '+919540598999';

const Tag: React.FC<{ tag: string; className?: string }> = ({ tag, className = '' }) => (
  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${TAG_STYLES[tag] || 'bg-gray-100 text-gray-700'} ${className}`}>
    {tag}
  </span>
);

// Left/right swipe on touch screens.
function useSwipe(onLeft: () => void, onRight: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.x;
      const dy = e.changedTouches[0].clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? onLeft : onRight)();
    },
  };
}

interface PosterNewsProps {
  onEnquire: () => void;
  onLightboxChange?: (open: boolean) => void;
}

const PosterNews: React.FC<PosterNewsProps> = ({ onEnquire, onLightboxChange }) => {
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState(0); // index into `list`
  const [paused, setPaused] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null); // index into POSTERS
  const sectionRef = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const bulletinRef = useRef<HTMLDivElement>(null);

  const list = filter === 'All' ? POSTERS : POSTERS.filter((p) => p.tag === filter);
  const current = list[Math.min(active, list.length - 1)];

  const next = useCallback(() => setActive((a) => (a + 1) % list.length), [list.length]);
  const prev = useCallback(() => setActive((a) => (a - 1 + list.length) % list.length), [list.length]);

  // Only run the slideshow while the section is on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = onScreen && !paused && lightbox === null && list.length > 1;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(t);
  }, [running, active, next]);

  // Keep the active bulletin item visible inside its own scroller (never scrolls the page).
  // The scroller is position:relative, so item offsets are already relative to it.
  useEffect(() => {
    const box = bulletinRef.current;
    const item = box?.querySelector<HTMLElement>(`[data-idx="${active}"]`);
    if (!box || !item) return;
    const horizontal = box.scrollWidth > box.clientWidth + 4;
    if (horizontal) {
      box.scrollTo({ left: item.offsetLeft - 16, behavior: 'smooth' });
    } else {
      box.scrollTo({ top: item.offsetTop - 8, behavior: 'smooth' });
    }
  }, [active, filter]);

  const openLightbox = (p: Poster) => setLightbox(POSTERS.indexOf(p));
  const featuredSwipe = useSwipe(next, prev);

  useEffect(() => {
    onLightboxChange?.(lightbox !== null);
  }, [lightbox, onLightboxChange]);

  const tickerItems = [...POSTERS, ...POSTERS];

  return (
    <section ref={sectionRef} id="updates" className="relative bg-gradient-to-b from-[#001229] via-[#002147] to-[#001a38] text-white overflow-hidden">
      {/* ---------- Breaking-news ticker ---------- */}
      <div className="relative flex items-stretch bg-white/5 border-y border-white/10 backdrop-blur">
        <div className="relative z-10 flex items-center gap-2 bg-red-600 px-3 sm:px-5 py-2.5 shrink-0 shadow-[8px_0_20px_rgba(0,0,0,.35)]">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
          </span>
          <span className="font-black text-xs sm:text-sm tracking-wider uppercase">ताज़ा खबर</span>
        </div>
        <div className="flex-1 overflow-hidden group">
          <div className="flex w-max whitespace-nowrap animate-ticker group-hover:[animation-play-state:paused] py-2.5">
            {tickerItems.map((p, i) => (
              <button
                key={i}
                onClick={() => openLightbox(p)}
                className="mx-6 text-xs sm:text-sm font-semibold text-white/90 hover:text-[#FFD56B] transition-colors"
              >
                <span className="text-[#D4AF37] mr-2">◆</span>
                {p.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[30rem] h-[30rem] rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 py-14 sm:py-20">
        {/* ---------- Header ---------- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[#D4AF37] font-bold tracking-[0.3em] uppercase text-[11px] sm:text-xs mb-3">
              <span className="w-6 h-px bg-[#D4AF37]" /> LIC Samachar
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold leading-tight">
              Latest Plans <span className="text-shimmer">&amp; Offers</span>
            </h2>
            <p className="text-white/60 mt-3 text-sm sm:text-base max-w-xl">
              New LIC plans, explained in one picture. Tap any poster to see it full size, share it on WhatsApp, or ask us about it.
            </p>
          </div>
          <div className="-mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto scrollbar-hide">
            <div className="flex gap-2 min-w-max">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => { setFilter(f); setActive(0); }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                    filter === f
                      ? 'bg-[#D4AF37] text-[#002147] border-[#D4AF37] shadow-lg shadow-[#D4AF37]/20'
                      : 'border-white/20 text-white/80 hover:border-[#D4AF37] hover:text-[#D4AF37]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6 lg:gap-8">
          {/* ---------- Featured "TV screen" ---------- */}
          <div
            className="relative rounded-3xl overflow-hidden bg-black/40 ring-1 ring-white/10 shadow-2xl shadow-black/40 aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-[620px] select-none"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            {...featuredSwipe}
          >
            {current && (
              <div key={current.src} className="absolute inset-0 animate-fade-in">
                <img src={current.src} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-50" />
                <button
                  onClick={() => openLightbox(current)}
                  className="absolute inset-0 flex items-center justify-center p-3 sm:p-6 pb-16 sm:pb-20 cursor-zoom-in"
                  aria-label={`Open poster: ${current.sub}`}
                >
                  <img
                    src={current.src}
                    width={current.w}
                    height={current.h}
                    alt={`${current.title}: ${current.sub}`}
                    decoding="async"
                    className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl shadow-2xl animate-pop-in"
                  />
                </button>
              </div>
            )}

            {/* top labels */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-2 pointer-events-none">
              <span className="flex items-center gap-1.5 bg-red-600 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-md shadow">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Live
              </span>
              {current?.isNew && (
                <span className="bg-[#D4AF37] text-[#002147] text-[10px] sm:text-xs font-black uppercase px-2.5 py-1 rounded-md shadow">New</span>
              )}
            </div>
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-black/50 backdrop-blur text-white text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-md pointer-events-none">
              {Math.min(active, list.length - 1) + 1} / {list.length}
            </div>

            {/* arrows */}
            {list.length > 1 && (
              <>
                <button onClick={prev} aria-label="Previous poster" className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-[#D4AF37] hover:text-[#002147] backdrop-blur flex items-center justify-center transition-all">
                  <i className="fas fa-chevron-left" />
                </button>
                <button onClick={next} aria-label="Next poster" className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-[#D4AF37] hover:text-[#002147] backdrop-blur flex items-center justify-center transition-all">
                  <i className="fas fa-chevron-right" />
                </button>
              </>
            )}

            {/* lower third */}
            {current && (
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent pt-8 px-4 sm:px-6 pb-3">
                <div className="flex items-center gap-3">
                  <Tag tag={current.tag} className="shrink-0" />
                  <p className="text-xs sm:text-sm font-semibold truncate text-white/90">{current.sub}</p>
                </div>
                <div className="mt-2.5 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    key={`${current.src}-${running}`}
                    className="h-full bg-[#D4AF37] rounded-full"
                    style={running ? { animation: `progress ${SLIDE_MS}ms linear both` } : { width: 0 }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* ---------- News bulletin ---------- */}
          <div className="flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg sm:text-xl flex items-center gap-2">
                <i className="fas fa-newspaper text-[#D4AF37]" /> News Bulletin
              </h3>
              <span className="text-[11px] text-white/50 lg:hidden">Swipe →</span>
            </div>
            <div
              ref={bulletinRef}
              onTouchStart={() => setPaused(true)}
              className="relative flex lg:flex-col gap-3 overflow-x-auto lg:overflow-x-hidden lg:overflow-y-auto snap-x snap-mandatory lg:snap-none scrollbar-hide -mx-4 px-4 lg:mx-0 lg:px-0 pb-1 lg:pr-1 lg:h-[572px]"
            >
              {list.map((p, i) => {
                const on = i === active;
                return (
                  <button
                    key={p.src}
                    data-idx={i}
                    onClick={() => { setActive(i); openLightbox(p); }}
                    className={`group snap-start shrink-0 w-[80%] sm:w-[46%] lg:w-full text-left flex gap-3 p-3 rounded-2xl border transition-[background-color,border-color,box-shadow,transform] duration-300 ${
                      on
                        ? 'bg-white text-[#002147] border-[#D4AF37] shadow-xl shadow-black/30 lg:translate-x-1'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden bg-white/10">
                      <img src={p.src} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-110" />
                      {on && <span className="absolute inset-0 ring-2 ring-inset ring-[#D4AF37] rounded-xl" />}
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <Tag tag={p.tag} />
                        {p.isNew && <span className="text-[10px] font-black text-red-500 uppercase animate-pulse">New</span>}
                      </div>
                      <p className={`font-bold text-sm leading-snug line-clamp-2 ${on ? 'text-[#002147]' : 'text-white'}`}>{p.title}</p>
                      <p className={`text-xs mt-1 line-clamp-1 ${on ? 'text-gray-500' : 'text-white/50'}`}>{p.sub}</p>
                      <span className={`mt-auto pt-1 text-[11px] font-bold ${on ? 'text-[#b8902a]' : 'text-[#D4AF37]/80'}`}>
                        View full poster →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ---------- CTA strip ---------- */}
        <div className="mt-10 sm:mt-12 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#f3d77a] to-[#D4AF37] animate-gradient text-[#002147] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl shadow-[#D4AF37]/20">
          <div className="text-center sm:text-left">
            <p className="font-black text-lg sm:text-xl">Liked a plan? Get your free personalised quote.</p>
            <p className="text-sm font-medium text-[#002147]/75">पसंद आया प्लान? मुफ़्त सलाह के लिए अभी संपर्क करें।</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <button onClick={onEnquire} className="btn-shine flex-1 sm:flex-none bg-[#002147] text-white px-6 py-3 rounded-full font-bold text-sm hover:scale-105 active:scale-95 transition-transform">
              Get Free Plan
            </button>
            <a href={`tel:${PHONE}`} className="flex-1 sm:flex-none text-center border-2 border-[#002147] px-6 py-3 rounded-full font-bold text-sm hover:bg-[#002147] hover:text-white transition-colors">
              <i className="fas fa-phone mr-2" />Call Now
            </a>
          </div>
        </div>
      </div>

      {lightbox !== null && (
        <PosterLightbox
          index={lightbox}
          onIndex={setLightbox}
          onClose={() => setLightbox(null)}
          onEnquire={() => { setLightbox(null); onEnquire(); }}
        />
      )}
    </section>
  );
};

interface LightboxProps {
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onEnquire: () => void;
}

const PosterLightbox: React.FC<LightboxProps> = ({ index, onIndex, onClose, onEnquire }) => {
  const p = POSTERS[index];
  const go = useCallback((d: number) => onIndex((index + d + POSTERS.length) % POSTERS.length), [index, onIndex]);
  const swipe = useSwipe(() => go(1), () => go(-1));

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prevOverflow; };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  const pageUrl = typeof window !== 'undefined' ? `${window.location.origin}${p.src}` : p.src;
  const waText = encodeURIComponent(`${p.title}\n${p.sub}\n\n${pageUrl}\n\nDetails: ${typeof window !== 'undefined' ? window.location.origin : ''} | Call ${PHONE}`);

  return (
    <div className="fixed inset-0 z-[90] bg-black/95 backdrop-blur-sm flex flex-col animate-fade-in" role="dialog" aria-modal="true" aria-label={p.sub}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-white shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Tag tag={p.tag} className="shrink-0" />
          <p className="text-sm font-semibold truncate">{p.title}</p>
        </div>
        <button onClick={onClose} aria-label="Close" className="w-10 h-10 shrink-0 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
          <i className="fas fa-times text-lg" />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-16" onClick={onClose} {...swipe}>
        <img
          key={p.src}
          src={p.src}
          width={p.w}
          height={p.h}
          alt={`${p.title}: ${p.sub}`}
          onClick={(e) => e.stopPropagation()}
          className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-2xl animate-pop-in"
        />
        <button onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous poster" className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-[#D4AF37] hover:text-[#002147] text-white items-center justify-center transition-colors">
          <i className="fas fa-chevron-left" />
        </button>
        <button onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next poster" className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-[#D4AF37] hover:text-[#002147] text-white items-center justify-center transition-colors">
          <i className="fas fa-chevron-right" />
        </button>
      </div>

      <div className="shrink-0 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex justify-center gap-1.5 mb-3">
          {POSTERS.map((_, i) => (
            <button key={i} onClick={() => onIndex(i)} aria-label={`Poster ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-[#D4AF37]' : 'w-1.5 bg-white/30'}`} />
          ))}
        </div>
        <div className="max-w-xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          <button onClick={onEnquire} className="btn-shine bg-[#D4AF37] text-[#002147] rounded-full py-3 font-bold text-xs sm:text-sm">
            <i className="fas fa-gift mr-1.5" />Free Plan
          </button>
          <a href={`https://wa.me/?text=${waText}`} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] text-white rounded-full py-3 font-bold text-xs sm:text-sm text-center">
            <i className="fab fa-whatsapp mr-1.5" />Share
          </a>
          <a href={`tel:${PHONE}`} className="bg-white/10 hover:bg-white/20 text-white rounded-full py-3 font-bold text-xs sm:text-sm text-center">
            <i className="fas fa-phone mr-1.5" />Call
          </a>
        </div>
      </div>
    </div>
  );
};

export default PosterNews;
