import type { Metadata } from "next";
import "./globals.css";
import CreditsFooter from "@/components/CreditsFooter";

export const metadata: Metadata = {
  title: "Duo Snap Studio — Live Virtual Photobooth",
  description: "Foto bareng jarak jauh secara real-time dengan zoom, ganti kamera, background, dan strip editor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-[100dvh] flex flex-col justify-between antialiased selection:bg-orange-200">
        <div className="flex-1 flex flex-col">{children}</div>
        <CreditsFooter />
      </body>
    </html>
  );
}
