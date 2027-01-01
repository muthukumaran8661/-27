import type { Metadata } from "next";
import { Cinzel, Noto_Serif_Tamil, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/MotionProvider";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const notoSerifTamil = Noto_Serif_Tamil({
  subsets: ["tamil"],
  weight: ["500", "600", "700"],
  variable: "--font-tamil",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ஆதிரை '27 (AATHIRAI '27) | The Beginning of Brilliance",
  description:
    "AATHIRAI '27 — Inspired by Tamil Heritage, Driven by Tomorrow. A grand Imperial Chola themed national technical symposium celebrating knowledge, creativity, and innovation on February 1, 2027.",
  keywords: [
    "AATHIRAI 27",
    "ஆதிரை 27",
    "Technical Symposium",
    "Tamil Heritage",
    "Chola Dynasty",
    "Engineering Symposium",
    "February 2027",
  ],
  openGraph: {
    title: "ஆதிரை '27 | The Beginning of Brilliance",
    description:
      "Inspired by Tamil Heritage, Driven by Tomorrow. Ancient Wisdom. Modern Innovation. February 1, 2027.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${notoSerifTamil.variable} ${plusJakarta.variable}`}
    >
      <body className="font-sans-body bg-[#100B08] text-[#F5E6C8] antialiased selection:bg-[#D4AF37]/30 selection:text-white">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
