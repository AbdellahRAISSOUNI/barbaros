import { pageMeta } from '@/lib/seo';

export const metadata = {
  ...pageMeta('/login', "Sign in", "Sign in to Barbaros."),
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
