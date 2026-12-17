'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Share2, ShieldCheck, Sun, ScanLine } from 'lucide-react';
import { generateQRCodeDataURL, downloadQRCode } from '@/lib/utils/qrcode';
import { PageHeader, Rise, Btn, ease } from '@/components/dash/ui';

export default function MemberCardPage() {
  const { data: session } = useSession();
  const [qr, setQr] = useState('');
  const id = session?.user?.id;
  const name = session?.user?.name || 'Member';

  useEffect(() => {
    if (!id) return;
    generateQRCodeDataURL(id, { width: 640, margin: 0, color: { dark: '#1C1512', light: '#FBF8F2' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [id]);

  const share = async () => {
    if (!qr || !('share' in navigator)) return;
    const blob = await (await fetch(qr)).blob();
    try {
      await navigator.share({ title: 'Barbaros member card', files: [new File([blob], 'barbaros-card.png', { type: 'image/png' })] });
    } catch {}
  };

  const memberNo = (id || '').slice(-5).toUpperCase().padStart(5, '0');

  return (
    <div>
      <PageHeader
        eyebrow="Loyalty"
        title="Your member card"
        lede="Show it at the chair. Your barber scans it, the visit lands on your card and your rewards move forward."
        actions={
          <>
            <Btn variant="dark" icon={Download} onClick={() => qr && downloadQRCode(qr, `barbaros-${name}.png`)}>Save to phone</Btn>
            <Btn variant="light" icon={Share2} onClick={share}>Share</Btn>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,560px)_1fr]">
        <Rise i={1}>
          <motion.div
            initial={{ rotateX: 8, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            transition={{ duration: 1, ease }}
            className="grain relative isolate overflow-hidden rounded-[28px] bg-[#17110E] p-7 text-[#F7F4EE] shadow-[0_30px_60px_-30px_rgba(23,17,14,.55)] sm:p-9"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(176,141,87,.35),transparent_65%)]" />
            <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(27,59,54,.5),transparent_65%)]" />

            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-[#B08D57]/60 font-display text-[18px] text-[#E6D5B3]">B</span>
                <div>
                  <div className="font-display text-[20px] leading-none">Barbaros</div>
                  <div className="mt-1 text-[9.5px] uppercase tracking-[.28em] text-[#B08D57]">House of grooming</div>
                </div>
              </div>
              <span className="rounded-full px-3 py-1 text-[10px] uppercase tracking-[.22em] text-[#E6D5B3] ring-1 ring-[#B08D57]/50">Gold</span>
            </div>

            <div className="mt-9 flex flex-col items-center gap-7 sm:flex-row sm:items-end">
              <div className="relative rounded-[20px] bg-[#FBF8F2] p-4 shadow-[inset_0_0_0_1px_rgba(0,0,0,.04)]">
                {qr ? (
                  <img src={qr} alt="Member QR code" className="h-[200px] w-[200px] sm:h-[188px] sm:w-[188px]" />
                ) : (
                  <div className="h-[200px] w-[200px] animate-pulse rounded-lg bg-[#EFE9DE] sm:h-[188px] sm:w-[188px]" />
                )}
                <motion.span
                  className="pointer-events-none absolute inset-x-4 h-px bg-gradient-to-r from-transparent via-[#B08D57] to-transparent"
                  initial={{ top: '12%' }}
                  animate={{ top: ['12%', '88%', '12%'] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
              <div className="w-full text-center sm:text-left">
                <div className="text-[10px] uppercase tracking-[.26em] text-[#F7F4EE]/45">Member</div>
                <div className="mt-1.5 font-display text-[28px] leading-tight">{name}</div>
                <div className="mt-6 flex justify-center gap-8 sm:justify-start">
                  <div>
                    <div className="text-[10px] uppercase tracking-[.22em] text-[#F7F4EE]/45">N°</div>
                    <div className="num mt-1 font-display text-[18px] text-[#E6D5B3]">{memberNo}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[.22em] text-[#F7F4EE]/45">Since</div>
                    <div className="num mt-1 font-display text-[18px] text-[#E6D5B3]">2024</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </Rise>

        <Rise i={2} className="panel p-6 sm:p-8">
          <div className="eyebrow mb-2">At the chair</div>
          <h2 className="text-[24px] leading-tight text-[#1C1512]">Three seconds, then sit back.</h2>
          <ol className="mt-6 space-y-5">
            {[
              { icon: Sun, t: 'Turn your brightness up', d: 'A bright screen scans on the first try.' },
              { icon: ScanLine, t: 'Hand it to your barber', d: 'They scan the card before your cut begins.' },
              { icon: ShieldCheck, t: 'Keep it to yourself', d: 'The code is tied to your account, so only share it with the shop.' },
            ].map((s, i) => (
              <li key={s.t} className="flex gap-4">
                <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3EFE8] font-display text-[15px] text-[#775C39]">{i + 1}</span>
                <div>
                  <div className="flex items-center gap-2 text-[14.5px] font-medium text-[#1C1512]">
                    <s.icon className="h-4 w-4 text-[#B08D57]" strokeWidth={1.6} />
                    {s.t}
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-[#685F54]">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Rise>
      </div>
    </div>
  );
}
