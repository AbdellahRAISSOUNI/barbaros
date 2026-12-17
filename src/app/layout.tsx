import type { Metadata } from "next";
import { Inter, Inter_Tight, Fraunces } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/components/shared/AuthProvider";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const nunito = Inter_Tight({ subsets: ["latin"], variable: "--font-dash" });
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
      <body className={cn(inter.className, inter.variable, nunito.variable, fraunces.variable, "min-h-screen bg-background antialiased")}>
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
