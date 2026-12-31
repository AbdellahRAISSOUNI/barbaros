import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/barber', '/client', '/api/', '/test-scanner', '/camera-test.html', '/header-test.html'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
