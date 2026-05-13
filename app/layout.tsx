import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ship2Aruba",
  description: "Package forwarding portal for admin and client users.",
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
