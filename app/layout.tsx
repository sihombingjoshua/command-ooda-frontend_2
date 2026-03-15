import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "COMMAND-OODA Dashboard",
  description: "Military-themed tactical productivity dashboard based on the OODA Loop",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jetbrainsMono.className} bg-[#0A0E17] text-gray-200 antialiased`}>
        {children}
      </body>
    </html>
  );
}
