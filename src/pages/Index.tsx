import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Models } from "@/components/Models";
import { VoucherBanner } from "@/components/VoucherBanner";
import { ElectricBanner } from "@/components/ElectricBanner";
import { Services } from "@/components/Services";
import { StoresGrid } from "@/components/StoresGrid";
import { PageShell } from "@/components/PageShell";

const Index = () => {
  return (
    <PageShell
      title="Lions Seminovos — Carros com procedência e garantia"
      description="Mais de 500 seminovos vistoriados em 15 lojas no RJ, SP e EUA. Voucher de R$ 3.000, financiamento em 60x e garantia Lions."
    >
      <Hero />
      <Marquee />
      <Models />
      <VoucherBanner />
      <ElectricBanner />
      <Services />
      <StoresGrid />
    </PageShell>
  );
};

export default Index;
