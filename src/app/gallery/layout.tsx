import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta(
  '/gallery',
  "Gallery",
  "Cuts, fades and beards from the chair, with before and after photos.",
);

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] antialiased">{children}</div>;
}
