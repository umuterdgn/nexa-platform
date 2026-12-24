import { Footer } from "./Footer";

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="min-h-screen pt-16 pb-20 md:pb-0">{children}</main>
      <Footer />
    </>
  );
}
