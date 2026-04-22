import { motion } from "framer-motion";
import { CreditCard, Calculator, FileCheck } from "lucide-react";
import { Link } from "react-router-dom";
import banner from "@/assets/banner-financing.jpg";

export const ElectricBanner = () => {
  return (
    <section id="financiamento" className="relative bg-ink text-white overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={banner}
          alt="Cliente recebendo as chaves do carro"
          width={1920}
          height={1080}
          loading="lazy"
          className="h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-transparent" />
      </div>

      <div className="container-x relative z-10 py-24 md:py-36">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-xl"
        >
          <span className="inline-flex items-center gap-2 bg-primary px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary-foreground">
            <CreditCard className="h-3 w-3" /> Financiamento facilitado
          </span>
          <h2 className="mt-6 text-display text-4xl md:text-6xl">
            APROVAÇÃO EM <br />
            <span className="text-primary">ATÉ 30 MIN.</span>
          </h2>
          <p className="mt-5 text-white/80 max-w-md">
            Trabalhamos com os principais bancos do país. Parcele em até 60x e leve seu seminovo para casa hoje mesmo.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/20 pt-8">
            {[
              { icon: Calculator, v: "60x", l: "Parcelas" },
              { icon: FileCheck, v: "30 min", l: "Aprovação" },
              { icon: CreditCard, v: "0%", l: "Entrada possível" },
            ].map((s) => (
              <div key={s.l}>
                <s.icon className="h-5 w-5 text-primary mb-2" />
                <div className="text-display text-2xl">{s.v}</div>
                <div className="text-[11px] uppercase tracking-widest text-white/60 mt-1">{s.l}</div>
              </div>
            ))}
          </div>

          <Link
            to="/financiamento"
            className="mt-10 inline-flex items-center gap-3 bg-primary px-7 py-4 text-sm font-bold uppercase tracking-wider text-primary-foreground transition-all hover:bg-primary/90 shadow-cta"
          >
            Simular agora
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
