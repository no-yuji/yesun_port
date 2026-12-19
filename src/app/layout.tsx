import type { Metadata } from "next";
import { Space_Grotesk, Work_Sans } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-work-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yesun — Portfolio",
  description:
    "Yesun — Mongolian Computer Science Engineering student in Debrecen, Hungary. App development, graphics programming, and community-driven tech.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${workSans.variable} bg-[#0a0b0d] text-white antialiased`}
    >
      <body className="min-h-screen bg-[#0a0b0d] text-white selection:bg-[#d4b62e]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
