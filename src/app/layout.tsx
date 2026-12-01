import { AppProviders } from "@/components/providers/app-providers";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "engageAI — Criar conta",
  description: "Crie sua conta na plataforma engageAI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-[100dvh] bg-background font-sans text-foreground antialiased selection:bg-emerald-600/15 selection:text-slate-900">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
