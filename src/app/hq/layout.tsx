import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nexa Holding — Komuta Kokpiti",
  description: "Nexa Holding 12 Departman Canlı Operasyon ve Yönetim Kokpiti",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HqLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0B132B] text-slate-100 antialiased selection:bg-[#14B8A6]/30 selection:text-teal-200">
      {children}
    </div>
  );
}

