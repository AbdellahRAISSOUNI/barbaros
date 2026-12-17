'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Check, Lock, Gift, Target } from 'lucide-react';
import { PageHeader, Rise, Btn, Panel, StatStrip, Stamps, Pill, Loading, ease } from '@/components/dash/ui';

interface Reward { _id: string; name: string; description?: string; visitsRequired: number; discountPercentage?: number; isActive: boolean }
interface RewardHistory { _id: string; rewardName: string; redeemedAt: string; redeemedBy: string; discountApplied?: number }
interface LoyaltyStatus {
  selectedReward?: Reward; eligibleRewards: Reward[]; visitsToNextReward: number; progressPercentage: number;
  canRedeem: boolean; totalVisits: number; currentProgressVisits: number; rewardsRedeemed: number; milestoneReached: boolean;
}

export default function RewardsPage() {
  const { data: session } = useSession();
  const [status, setStatus] = useState<LoyaltyStatus | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [history, setHistory] = useState<RewardHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const id = session?.user?.id;

  const load = async () => {
    if (!id) return;
    try {
      const [l, r, h] = await Promise.all([
        fetch(`/api/loyalty/${id}`).then((x) => x.json()),
        fetch(`/api/loyalty/${id}/rewards`).then((x) => x.json()),
        fetch(`/api/loyalty/${id}/history`).then((x) => x.json()),
      ]);
      if (l.success) setStatus(l.loyaltyStatus);
      if (r.success) setRewards(Array.isArray(r.rewards) ? r.rewards : []);
      if (h.success) setHistory(h.history || []);
    } catch {
      toast.error('Could not load your rewards');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, [id]);

  const choose = async (rewardId: string) => {
    setBusy(rewardId);
    try {
      const res = await fetch(`/api/loyalty/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rewardId }) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Could not set that goal');
      toast.success('New goal set');
      await load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <Loading label="Loading your rewards" />;
  if (!status) return <Loading label="Rewards are not available right now" />;

  const goal = status.selectedReward;
  const target = goal?.visitsRequired || 10;
  const done = Math.min(status.currentProgressVisits, target);
  const eligible = new Set(status.eligibleRewards.map((r) => r._id));
  const sorted = [...rewards].sort((a, b) => a.visitsRequired - b.visitsRequired);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Loyalty"
        title={<>Every visit counts <span className="text-[#B08D57]">towards something.</span></>}
        lede="Pick the reward you are working towards. Unlocked rewards are applied by your barber at the chair."
        actions={<Btn href="/client/qrcode" variant="dark">Show member card</Btn>}
      />

      <Rise i={1}>
        <div className="grain relative isolate grid gap-8 overflow-hidden rounded-[24px] bg-[#17110E] p-7 text-[#F7F4EE] sm:p-9 lg:grid-cols-[1.3fr_1fr]">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(176,141,87,.32),transparent_65%)]" />
          <div>
            <div className="text-[10px] uppercase tracking-[.26em] text-[#B08D57]">Current goal</div>
            <div className="mt-2 font-display text-[34px] leading-tight sm:text-[40px]">{goal?.name || 'Choose a reward'}</div>
            {goal?.description && <p className="mt-2 max-w-md text-[14px] text-[#F7F4EE]/60">{goal.description}</p>}
            <div className="mt-7"><Stamps done={done} total={target} dark /></div>
          </div>
          <div className="flex flex-col justify-end lg:items-end">
            <div className="num font-display text-[72px] leading-none">
              {done}<span className="text-[#F7F4EE]/30">/{target}</span>
            </div>
            <div className="mt-2 text-[13px] text-[#F7F4EE]/55">{status.visitsToNextReward > 0 ? `${status.visitsToNextReward} visits to go` : 'Ready at your next visit'}</div>
            <div className="mt-5 h-[3px] w-full max-w-[260px] overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full bg-[#B08D57]" initial={{ width: 0 }} animate={{ width: `${(done / target) * 100}%` }} transition={{ duration: 1.4, ease, delay: 0.3 }} />
            </div>
          </div>
        </div>
      </Rise>

      <Rise i={2}>
        <StatStrip
          items={[
            { label: 'Lifetime visits', value: status.totalVisits, note: 'since you joined' },
            { label: 'On this card', value: `${done}/${target}`, note: `${Math.round((done / target) * 100)}% there` },
            { label: 'Ready to claim', value: status.eligibleRewards.length, note: 'at your next visit', tone: 'up' },
            { label: 'Rewards enjoyed', value: status.rewardsRedeemed, note: 'lifetime' },
          ]}
        />
      </Rise>

      <Rise i={3}>
        <Panel kicker="The collection" title="Rewards you can work towards">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {sorted.map((r, i) => {
              const unlocked = eligible.has(r._id);
              const current = goal?._id === r._id;
              const pct = Math.min(100, (status.currentProgressVisits / r.visitsRequired) * 100);
              return (
                <motion.div
                  key={r._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease, delay: 0.3 + i * 0.06 }}
                  className={`relative flex flex-col rounded-[18px] p-5 ring-1 transition ${
                    current ? 'bg-[#1C1512] text-[#F7F4EE] ring-[#1C1512]' : 'bg-[#FBF9F5] ring-[#E9E2D6] hover:ring-[#D8CEBF]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-full ${current ? 'bg-[#B08D57] text-[#1C1512]' : unlocked ? 'bg-[#DDE8E4] text-[#1F453C]' : 'bg-[#F3EFE8] text-[#857B6E]'}`}>
                      {unlocked ? <Check className="h-4 w-4" strokeWidth={2} /> : current ? <Target className="h-4 w-4" strokeWidth={1.8} /> : <Lock className="h-4 w-4" strokeWidth={1.6} />}
                    </span>
                    {current ? <Pill tone="dark">Your goal</Pill> : unlocked ? <Pill tone="green">Unlocked</Pill> : <span className="num text-[12px] text-[#857B6E]">{r.visitsRequired} visits</span>}
                  </div>
                  <div className={`mt-5 font-display text-[20px] leading-snug ${current ? '' : 'text-[#1C1512]'}`}>{r.name}</div>
                  <p className={`mt-1 flex-1 text-[13px] leading-relaxed ${current ? 'text-[#F7F4EE]/60' : 'text-[#685F54]'}`}>{r.description}</p>
                  <div className={`mt-5 h-[3px] overflow-hidden rounded-full ${current ? 'bg-white/10' : 'bg-[#EFE9DE]'}`}>
                    <div className={`h-full ${unlocked ? 'bg-[#2A5449]' : 'bg-[#B08D57]'}`} style={{ width: `${pct}%` }} />
                  </div>
                  {!current && !unlocked && (
                    <button
                      onClick={() => choose(r._id)}
                      disabled={busy === r._id}
                      className="mt-4 h-9 rounded-full text-[12.5px] font-medium text-[#1C1512] ring-1 ring-[#D8CEBF] transition hover:bg-[#1C1512] hover:text-[#F7F4EE] disabled:opacity-50"
                    >
                      {busy === r._id ? 'Saving' : 'Make this my goal'}
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </Panel>
      </Rise>

      <Rise i={4}>
        <Panel kicker="Enjoyed" title="Rewards you have used">
          {history.length === 0 ? (
            <p className="text-[14px] text-[#857B6E]">Your first reward will show up here.</p>
          ) : (
            <ul className="divide-y divide-[#EFE9DE]">
              {history.map((h) => (
                <li key={h._id} className="flex items-center gap-4 py-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EAD8] text-[#775C39]"><Gift className="h-4 w-4" strokeWidth={1.6} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-medium text-[#1C1512]">{h.rewardName}</div>
                    <div className="text-[12.5px] text-[#857B6E]">Applied by {h.redeemedBy}</div>
                  </div>
                  <div className="num text-right text-[13px] text-[#685F54]">
                    {new Date(h.redeemedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </Rise>
    </div>
  );
}
