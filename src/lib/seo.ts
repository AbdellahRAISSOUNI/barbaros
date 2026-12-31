import type { Metadata } from 'next';

export const SITE_URL = 'https://barbaros-pink.vercel.app';
export const SITE_NAME = "Barbaros";
export const HOME_TITLE = "Barbaros | Barbershop booking and loyalty cards";
export const HOME_DESCRIPTION =
  "Book a sitting, collect a stamp at every visit and see your rewards. Barbaros is a barbershop web app with dashboards for the owner and the barbers.";

const IMAGE = {
  url: '/og.jpg',
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: "Barbaros: a proper cut, unhurried. The barbershop website and its loyalty card on a phone",
};

/** Title, description, canonical address and share card for one page. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  const full = path === '/' ? title : `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      url: path,
      title: full,
      description,
      images: [IMAGE],
    },
    twitter: { card: 'summary_large_image', title: full, description, images: [IMAGE] },
  };
}
