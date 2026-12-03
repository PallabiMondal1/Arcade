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
  metadataBase: new URL("https://my-arcade.arcadespark.workers.dev"),
  title: {
    default: "My Arcade — Play Free Browser Games",
    template: "%s | My Arcade",
  },
  description:
    "Play free browser arcade games online with instant controls and new games added regularly.",
  verification: {
    google: "IXJ9WL7K4AvYXKx0C5W2XyV3KoSdeSKLW4Lkn5VuWu8",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
