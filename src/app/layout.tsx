import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "shieldAI",
  description: "AI-powered scam, phishing, smishing, and Ponzi fraud forensic analyzer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}