import { motion } from "framer-motion";
import { ArrowUpRight, Gauge, Calendar, Fuel } from "lucide-react";
import { Link } from "react-router-dom";
import { LIONS_VEHICLES_SNAPSHOT as VEHICLES } from "@/data/veiculos";

export const Models = () => {
  return (
    <section id="catalogo" className="bg-background py-20 md:py-32">
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              Estoque selecionado
            </span>
            <h2 className="mt-3 text-display text-4xl md:text-6xl text-foreground">
              Seminovos com <br />
              <span className="text-primary">procedência garantida.</span>
            </h2>
          </div>
          <p className="max-w-md text-muted-foreground">
            Todos os veículos passam por mais de 100 itens de inspeção técnica e visual antes de entrar no nosso pátio.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {VEHICLES.slice(0, 4).map((v, i) => (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="group block bg-surface overflow-hidden hover:shadow-card transition-all border border-border"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={v.img}
                  alt={v.name}
                  width={1280}
                  height={960}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-muted-foreground">
                      {v.brand}
                    </div>
                    <h3 className="text-display text-xl mt-1 text-foreground">{v.name}</h3>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-foreground transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {v.year}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Gauge className="h-3 w-3" /> {v.km} km
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Fuel className="h-3 w-3" /> {v.fuel}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-border flex items-baseline justify-between">
                  <span className="text-xs uppercase text-muted-foreground">a partir de</span>
                  <span className="text-display text-lg text-primary">{v.price}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-3 bg-ink px-7 py-4 text-sm font-bold uppercase tracking-wider text-white hover:bg-ink/90 transition"
          >
            Ver catálogo completo
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
