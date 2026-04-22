import { motion } from "framer-motion";
import { MapPin, ArrowUpRight } from "lucide-react";
import { STORES, type Store } from "@/data/lojas";
import { WHATSAPP_URL } from "@/data/lions";

export const StoresGrid = () => {
  return (
    <section id="lojas" className="bg-background py-20 md:py-32">
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              Onde estamos
            </span>
            <h2 className="mt-3 text-display text-4xl md:text-6xl text-foreground">
              15 lojas no <br />
              <span className="text-primary">Rio, São Paulo e EUA.</span>
            </h2>
          </div>
          <p className="max-w-md text-muted-foreground">
            Encontre a loja Lions Seminovos mais próxima e agende uma visita para conhecer pessoalmente nosso estoque.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {STORES.map((s, i) => {
            const whatsapp = s.whatsapp ? `https://wa.me/${s.whatsapp}` : WHATSAPP_URL;
            return (
              <motion.a
                key={s.id}
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                className="bg-background p-6 group hover:bg-ink hover:text-white transition-colors flex items-start justify-between gap-4"
              >
                <div className="flex gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-display text-base">{s.name}</h3>
                    <p className="text-xs text-muted-foreground group-hover:text-white/60 mt-1">
                      {s.city}
                    </p>
                    {s.neighborhood && (
                      <p className="text-[11px] text-muted-foreground/70 group-hover:text-white/50 mt-0.5">
                        {s.neighborhood}
                      </p>
                    )}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
