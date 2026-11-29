// frontend/src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KaryaVaani — Your Voice. Your Actions.",
  description: "Multilingual, voice-first AI platform for essential digital services in India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#FAF5FF] min-h-screen">
        {children}
      </body>
    </html>
  );
}
