import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Nexa Holding — Komuta Kokpiti",
  description: "Nexa Holding 12 Departman Canlı Operasyon ve Yönetim Kokpiti",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Nexa HQ",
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
      className="min-h-screen bg-[#0A0A0C] text-zinc-100 antialiased selection:bg-[#0A84FF]/30 selection:text-white overflow-x-hidden"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif',
      }}
    >
      {children}
    </div>
  );
}
