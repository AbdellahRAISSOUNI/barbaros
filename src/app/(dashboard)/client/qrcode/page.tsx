'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Share2, ShieldCheck, Sun, ScanLine } from 'lucide-react';
import { generateQRCodeDataURL, downloadQRCode } from '@/lib/utils/qrcode';
import { PageHeader, Rise, Btn, ease } from '@/components/dash/ui';
import { Seal, Stamp } from '@/components/dash/brand';
import { WordmarkType } from '@/components/dash/logo';

export default function MemberCardPage() {
  const { data: session } = useSession();
  const [qr, setQr] = useState('');
  const id = session?.user?.id;
  const name = session?.user?.name || 'Member';

  useEffect(() => {
    if (!id) return;
    generateQRCodeDataURL(id, { width: 640, margin: 0, color: { dark: '#1D1D1F', light: '#FFFFFF' } })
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

  const memberNo = String(1000 + (parseInt((id || '0').slice(-6), 16) % 9000 || 0));

  return (
    <div>
      <PageHeader
        eyebrow="Your carnet"
        title={<>Your <em className="text-[var(--clay)]">carnet</em>.</>}
        lede="Show it at the chair. Your barber scans it, the visit lands on your card and your rewards move forward."
        actions={
          <>
            <Btn variant="dark" icon={Download} onClick={() => qr && downloadQRCode(qr, `barbaros-${name}.png`)}>Save to phone</Btn>
            <Btn variant="light" icon={Share2} onClick={share}>Share</Btn>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-10">
        <Rise i={1}>
          <motion.div
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease }}
            className="g-forest sheen relative isolate mx-auto w-full max-w-[400px] overflow-hidden rounded-[26px] text-white shadow-[0_40px_70px_-36px_rgba(15,36,32,.9)] lg:mx-0"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 opacity-[.13]"><Seal size={240} color="#E8D5AC" /></div>
            <div className="relative flex items-center justify-between px-6 pt-6">
              <div className="flex items-center gap-2.5">
                <Seal size={40} color="#E8D5AC" />
                <WordmarkType size={17} light />
              </div>
              <div className="text-right">
                <div className="text-[11px] font-semibold uppercase tracking-[.08em] text-white/55">Carnet</div>
                <div className="text-[15px] font-semibold tabular-nums">N°&thinsp;{memberNo}</div>
              </div>
            </div>
            <div className="relative mt-7 grid grid-cols-3 gap-3 px-6">
              {[['Member', name.split(' ')[0]], ['Sittings', '27'], ['Rank', 'Loyal']].map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-[.08em] text-white/55">{k}</div>
                  <div className="mt-0.5 truncate text-[19px] font-semibold tracking-[-0.01em]">{v}</div>
                </div>
              ))}
            </div>
            <div className="relative mx-6 mb-6 mt-7 flex flex-col items-center rounded-[18px] bg-white px-5 pb-4 pt-5">
              <div className="relative">
                {qr ? (
                  <img src={qr} alt="Member QR code" className="h-[196px] w-[196px]" />
                ) : (
                  <div className="h-[196px] w-[196px] animate-pulse rounded-lg bg-[#EEE]" />
                )}
                <motion.span
                  className="pointer-events-none absolute inset-x-0 h-[2px] rounded-full bg-[linear-gradient(90deg,transparent,#8B2635,transparent)]"
                  initial={{ top: '8%' }}
                  animate={{ top: ['8%', '92%', '8%'] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
              <div className="mt-3 text-[13px] font-medium tabular-nums tracking-[.14em] text-[#6E6E73]">Member {memberNo}</div>
            </div>
          </motion.div>
        </Rise>

        <div className="flex min-w-0 flex-col gap-6">
          <Rise i={2}>
            <h2 className="panel-title px-1 pb-2.5 text-[21px] text-[var(--ink)]">At the chair</h2>
            <ol className="group-surface inset-rows" style={{ ['--inset' as any]: '68px' }}>
              {[
                { icon: Sun, t: 'Turn your brightness up', d: 'A bright screen scans on the first try.' },
                { icon: ScanLine, t: 'Hand it to your barber', d: 'They scan it before your cut, and the stamp lands on your carnet.' },
                { icon: ShieldCheck, t: 'Keep it to yourself', d: 'The code is tied to your account, so only show it at the shop.' },
              ].map((s) => (
                <li key={s.t} className="flex items-center gap-4 px-4 py-4 sm:px-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[rgba(27,59,54,.08)] text-[var(--forest)]"><s.icon className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
                  <div className="min-w-0">
                    <div className="text-[15px] font-medium text-[var(--ink)]">{s.t}</div>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-[var(--mute)]">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Rise>
          <Rise i={3}>
            <div className="group-surface flex items-center gap-4 p-4 sm:p-5">
              <Stamp size={52} />
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-medium text-[var(--ink)]">Today's scan is stamp 8 of 10</div>
                <p className="mt-0.5 text-[13.5px] text-[var(--mute)]">Two more and the signature cut is on the house.</p>
              </div>
            </div>
          </Rise>
        </div>
      </div>
    </div>
  );
}
