import { pageMeta } from '@/lib/seo';

export const metadata = {
  ...pageMeta('/brand', "Brand sheet", "The Barbaros mark, wordmark and stamps."),
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
