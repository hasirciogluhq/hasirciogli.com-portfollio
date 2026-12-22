import { FootBar } from "@/components/Foot-Bar";
import { Footer } from "@/components/Footer";
import { PageRails } from "@/components/PageRails";

export default function BaseLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="home-lead-grid pb-[var(--footbar-height)]">
        <PageRails />
        {children}
        <Footer />
      </div>

      <FootBar />
    </>
  );
}
