import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, Fraunces } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL, pageMeta } from "@/lib/seo";
import { AuthProvider } from "@/components/shared/AuthProvider";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const nunito = Inter_Tight({ subsets: ["latin"], variable: "--font-dash" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-brand", style: ["normal", "italic"], axes: ["SOFT", "WONK", "opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMeta('/', HOME_TITLE, HOME_DESCRIPTION),
  applicationName: SITE_NAME,
  authors: [{ name: 'Abdellah Raissouni', url: 'https://abdellah-portfolio-five.vercel.app' }],
  creator: 'Abdellah Raissouni',
  keywords: ['Barbaros', 'barbershop', 'barber booking', 'loyalty card', 'appointment booking'],
};

export const viewport: Viewport = { themeColor: '#1F4A3E' };

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: HOME_DESCRIPTION,
      inLanguage: 'en',
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#app`,
      url: SITE_URL,
      name: SITE_NAME,
      description: HOME_DESCRIPTION,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      image: `${SITE_URL}/og.jpg`,
      author: { '@type': 'Person', name: 'Abdellah Raissouni', url: 'https://abdellah-portfolio-five.vercel.app' },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.className, inter.variable, nunito.variable, fraunces.variable, "min-h-screen bg-background antialiased")}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <AuthProvider>{children}</AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1F4A3E',
              color: '#F6F2EA',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#E9D49A', secondary: '#1F4A3E' } },
            error: { iconTheme: { primary: '#C2643F', secondary: '#1F4A3E' } },
          }}
        />
      </body>
    </html>
  );
}
