import { motion } from "framer-motion";
import { ShieldCheck, Wrench, FileText, Headphones } from "lucide-react";

const services = [
  { icon: ShieldCheck, title: "Garantia Lions", desc: "3 meses de cobertura mecânica em todos os seminovos da nossa rede." },
  { icon: Wrench, title: "Revisão completa", desc: "Mais de 100 itens inspecionados antes do veículo entrar em estoque." },
  { icon: FileText, title: "Documentação ok", desc: "Procedência checada, sem débitos e com transferência rápida." },
  { icon: Headphones, title: "Pós-venda", desc: "Equipe dedicada para te apoiar mesmo depois da compra." },
];

export const Services = () => {
  return (
    <section id="pos-venda" className="bg-surface py-20 md:py-32">
      <div className="container-x">
        <div className="max-w-2xl mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Compre com tranquilidade
          </span>
          <h2 className="mt-3 text-display text-4xl md:text-5xl text-foreground">
            Seminovo só é bom se for <span className="text-primary">de confiança.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="bg-background p-8 group hover:bg-primary transition-colors duration-300 cursor-pointer"
            >
              <s.icon className="h-8 w-8 mb-6 text-primary group-hover:text-primary-foreground transition-colors" />
              <h3 className="text-display text-xl mb-3 group-hover:text-primary-foreground transition-colors">
                {s.title}
              </h3>
              <p className="text-sm text-muted-foreground group-hover:text-primary-foreground/85 transition-colors">
                {s.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
