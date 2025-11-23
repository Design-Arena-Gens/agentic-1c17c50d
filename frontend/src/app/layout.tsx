import type { Metadata } from "next";
import { Open_Sans as OpenSans, Poppins } from "next/font/google";
import Providers from "@/providers/Providers";
import "./globals.css";

const openSans = OpenSans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Testfield Crowdtesting Platform",
  description:
    "Modern crowdtesting platform for distributed QA teams, inspired by Testlio and uTest.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${openSans.variable} ${poppins.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
