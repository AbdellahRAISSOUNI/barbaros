import type { Metadata } from "next";
import { Inter, Inter_Tight, Fraunces, Geist, Bodoni_Moda, Newsreader } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/components/shared/AuthProvider";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const nunito = Inter_Tight({ subsets: ["latin"], variable: "--font-dash" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", style: ["normal", "italic"], axes: ["opsz"] });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-news", style: ["normal", "italic"], axes: ["opsz"] });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-brand", style: ["normal", "italic"], axes: ["SOFT", "WONK", "opsz"] });

export const metadata: Metadata = {
  title: "Barbaros - Barber Shop Management System",
  description: "A modern barber shop management system for appointments and client management",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.ico', type: 'image/x-icon' }
    ],
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "try{var t=new URLSearchParams(location.search).get('theme')||localStorage.getItem('bth');if(t&&/^[abc]$/.test(t)){document.documentElement.dataset.theme=t;localStorage.setItem('bth',t)}}catch(e){}" }} /></head>
      <body className={cn(inter.className, inter.variable, nunito.variable, fraunces.variable, geist.variable, bodoni.variable, newsreader.variable, "min-h-screen bg-background antialiased")}>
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
