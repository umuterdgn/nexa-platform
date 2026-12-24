import { Footer } from "./Footer";

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="min-h-screen pt-20 md:pt-16 pb-24 md:pb-0">
        {children}
      </main>
      <Footer />
    </>
  );
}
