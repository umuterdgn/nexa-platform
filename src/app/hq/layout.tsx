import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Nexa Holding — Komuta Kokpiti",
  description: "Nexa Holding 12 Departman Canlı Operasyon ve Yönetim Kokpiti",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Nexa HQ",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0A0A0C",
};

export default function HqLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="hq-isolated min-h-screen bg-[#0A0A0C] text-zinc-100 antialiased selection:bg-[#0A84FF]/30 selection:text-white overflow-x-hidden"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif',
      }}
    >
      {children}
    </div>
  );
}
