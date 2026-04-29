import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Uhakika Hotspot Management",
  description: "Online-first ISP hotspot management dashboard"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full bg-zinc-950 text-zinc-100">{children}</body>
    </html>
  );
}
