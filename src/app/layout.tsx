import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { TabBar } from "@/components/layout/TabBar";
import { Providers } from "@/components/providers/SessionProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Alexandria — Biblioteca Exclusiva de Alto Rendimiento",
  description:
    "Plataforma de aprendizaje estructurado con los mejores videos de YouTube. Rutas, resúmenes y guías paso a paso.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.variable} min-h-screen bg-[#0a0a0f] font-sans antialiased`}>
        <Providers>
          <Header />
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-20 sm:pb-6">
            {children}
          </main>
          <TabBar />
        </Providers>
      </body>
    </html>
  );
}
