import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta(
  '/register',
  "Get your carnet",
  "Create an account to collect a stamp at every sitting and unlock rewards.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
