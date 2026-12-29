import type { Metadata } from "next";
import "./globals.css";
import { OfflineStatus } from "./offline-status";

export const metadata: Metadata = {
  title: "Storya",
  description: "Hikâyeleri keşfet ve oku.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body suppressHydrationWarning>
        <OfflineStatus />
        {children}
      </body>
    </html>
  );
}
