import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { ReactNode, useEffect } from "react";

type Props = {
  title: string;
  description: string;
  children: ReactNode;
};

export const PageShell = ({ title, description, children }: Props) => {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", description);
  }, [title, description]);

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      {children}
      <Footer />
      <WhatsAppFab />
    </main>
  );
};
