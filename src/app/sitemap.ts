import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

const PAGES: [string, number][] = [
  ['', 1],
  ['/reservations/new', 0.8],
  ['/gallery', 0.7],
  ['/register', 0.5],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(([path, priority]) => ({ url: `${SITE_URL}${path}`, priority }));
}
