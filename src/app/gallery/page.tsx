'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { SiteNav, SiteFooter, In, C } from '@/components/site/chrome';

interface Transformation {
  id: string;
  beforeImage: string;
  afterImage: string;
  beforeImages: string[];
  afterImages: string[];
  clientName: string;
  service: string;
  description: string;
  category: string;
  featured: boolean;
  createdAt: string;
}

const ROOM = [
  { src: '/images/shop/chairs.jpg', alt: 'Three leather chairs under copper lamps', cls: 'md:col-span-2 aspect-[16/10]' },
  { src: '/images/shop/lamps.jpg', alt: 'Copper lamps over the mirrors', cls: 'aspect-square md:aspect-auto' },
  { src: '/images/shop/chair-detail.jpg', alt: 'A leather barber chair on patterned tiles', cls: 'aspect-square md:aspect-auto' },
];

const label = (c: string) => (c ? c.charAt(0).toUpperCase() + c.slice(1) : c);
const when = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

export default function GalleryPage() {
  const [items, setItems] = useState<Transformation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState<Transformation | null>(null);

  useEffect(() => {
    fetch('/api/transformations/gallery')
      .then((r) => {
        if (!r.ok) throw new Error('Failed');
        return r.json();
      })
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setError('The gallery could not load just now.'))
      .finally(() => setLoading(false));
  }, []);

  const cats = useMemo(() => ['all', ...Array.from(new Set(items.map((t) => t.category).filter(Boolean)))], [items]);
  const shown = cat === 'all' ? items : items.filter((t) => t.category === cat);

  return (
    <main className="overflow-x-clip">
      <SiteNav />
      <section className="relative pt-[92px] md:pt-[120px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[480px]" style={{ background: 'radial-gradient(55% 60% at 15% 0%, rgba(201,166,106,.2), transparent 70%), radial-gradient(45% 50% at 90% 0%, rgba(139,38,53,.08), transparent 70%)' }} />
        <div className="relative mx-auto max-w-[1120px] px-5 md:px-8">
          <In><p className="text-[13px] font-semibold" style={{ color: C.oxblood }}>Gallery</p></In>
          <In d={0.05}>
            <h1 className="mt-2 text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] md:text-[72px]">
              Work from <em className="brand-serif font-medium" style={{ color: C.oxblood }}>the chair.</em>
            </h1>
          </In>
          <In d={0.1}>
            <p className="mt-4 max-w-[520px] text-[17px] leading-[1.5] text-[#6E6E73] md:text-[19px]">Recent sittings, shared with the client’s permission. Tap one to see the before and after.</p>
          </In>

          <In d={0.15}>
            <div className="mt-8 inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-[#E9E9EE] p-1">
              {cats.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className="relative shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors"
                  style={{ color: cat === c ? C.ink : C.mute }}
                >
                  {cat === c && <motion.span layoutId="seg" className="absolute inset-0 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.12)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className="relative">{c === 'all' ? 'All work' : label(c)}</span>
                </button>
              ))}
            </div>
          </In>

          <div className="mt-6 min-h-[320px]">
            {loading ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                {Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-[22px] bg-[#E9E9EE]" />)}
              </div>
            ) : error ? (
              <div className="rounded-[22px] bg-white p-8 text-center" style={{ boxShadow: '0 0 0 .5px rgba(0,0,0,.06)' }}>
                <p className="text-[17px] font-semibold">{error}</p>
                <button onClick={() => location.reload()} className="mt-4 rounded-full px-4 py-2 text-[14px] font-medium text-white" style={{ background: C.green }}>Try again</button>
              </div>
            ) : shown.length === 0 ? (
              <div className="rounded-[22px] bg-white p-10 text-center" style={{ boxShadow: '0 0 0 .5px rgba(0,0,0,.06)' }}>
                <p className="text-[17px] font-semibold">Nothing here yet</p>
                <p className="mt-1 text-[15px] text-[#6E6E73]">New work is added after each week of sittings.</p>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                <AnimatePresence mode="popLayout">
                  {shown.map((t, i) => (
                    <motion.button
                      layout
                      key={t.id}
                      type="button"
                      onClick={() => setOpen(t)}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.5, delay: 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
                      className={`group text-left ${i === 0 && cat === 'all' ? 'col-span-2 row-span-2' : ''}`}
                    >
                      <div className="relative overflow-hidden rounded-[22px]" style={{ boxShadow: '0 24px 50px -34px rgba(0,0,0,.55)' }}>
                        <img src={t.afterImage} alt={`${t.service} for ${t.clientName}`} className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${i === 0 && cat === 'all' ? 'aspect-[4/5] md:aspect-square' : 'aspect-[4/5]'}`} />
                        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 55%,rgba(0,0,0,.55))' }} />
                        <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">{label(t.category)}</span>
                        <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                          <p className={`${i === 0 && cat === 'all' ? 'text-[22px]' : 'text-[15px]'} font-semibold tracking-[-0.015em]`}>{t.service}</p>
                          <p className="text-[13px] text-white/80">{t.clientName} · {when(t.createdAt)}</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1120px] px-5 md:px-8">
          <In><p className="text-[13px] font-semibold" style={{ color: C.oxblood }}>The room</p></In>
          <In d={0.05}><h2 className="mt-2 text-[32px] font-semibold tracking-[-0.03em] md:text-[44px]">Brick, copper and <em className="brand-serif font-medium" style={{ color: C.oxblood }}>three chairs.</em></h2></In>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:grid-rows-2 md:gap-5">
            {ROOM.map((r, i) => (
              <In key={r.src} d={0.05 * i} y={24} className={i === 0 ? 'col-span-2 md:row-span-2' : ''}>
                <div className={`h-full overflow-hidden rounded-[22px] ${r.cls}`} style={{ boxShadow: '0 24px 50px -34px rgba(0,0,0,.55)' }}>
                  <img src={r.src} alt={r.alt} className="h-full w-full object-cover" />
                </div>
              </In>
            ))}
          </div>
          <In>
            <Link href="/reservations/new" className="group mt-8 flex items-center justify-between rounded-[22px] px-5 py-5 text-white md:px-7" style={{ background: 'linear-gradient(120deg,#275247,#1B3B36 60%,#10241F)' }}>
              <span>
                <span className="block text-[19px] font-semibold tracking-[-0.02em]">Want one of these?</span>
                <span className="text-[14px] text-white/70">Book a sitting and tell your barber what you liked.</span>
              </span>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight size={18} /></span>
            </Link>
          </In>
        </div>
      </section>

      <SiteFooter />

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-sm md:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div
              role="dialog"
              aria-label={`${open.service} for ${open.clientName}`}
              className="w-full max-w-[760px] overflow-hidden rounded-t-[26px] bg-white md:rounded-[26px]"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-[17px] font-semibold">{open.service}</p>
                  <p className="text-[13px] text-[#6E6E73]">{open.clientName} · {open.description}</p>
                </div>
                <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="grid h-9 w-9 place-items-center rounded-full bg-[#F2F2F7]"><X size={17} /></button>
              </div>
              <div className="grid grid-cols-2 gap-2 px-2 pb-2">
                {[['Before', open.beforeImages?.[0] || open.beforeImage], ['After', open.afterImages?.[0] || open.afterImage]].map(([l, src]) => (
                  <div key={l} className="relative overflow-hidden rounded-[18px] bg-[#F2F2F7]">
                    <img src={src} alt={`${l} the ${open.service}`} className="aspect-[4/5] w-full object-cover" />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">{l}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
