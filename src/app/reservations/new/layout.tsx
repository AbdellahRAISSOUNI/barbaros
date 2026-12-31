import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta(
  '/reservations/new',
  "Book a sitting",
  "No account needed. Pick a day and a time, and the shop calls you to confirm.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
