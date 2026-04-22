import { motion } from "framer-motion";
import { Ticket, ArrowRight } from "lucide-react";
import { STORES, WHATSAPP_URL } from "@/data/lions";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export const VoucherBanner = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [store, setStore] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !store) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    toast({
      title: "Voucher solicitado!",
      description: `${name}, em breve um consultor da ${store} entrará em contato.`,
    });
    setName("");
    setPhone("");
    setStore("");
  };

  return (
    <section id="voucher" className="bg-gradient-voucher py-16 md:py-24 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-white blur-3xl" />
        <div className="absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-gold blur-3xl" />
      </div>

      <div className="container-x relative grid lg:grid-cols-2 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-white"
        >
          <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3 py-1 text-xs font-bold uppercase tracking-widest border border-white/20">
            <Ticket className="h-3 w-3" /> Promoção exclusiva
          </span>
          <h2 className="mt-5 text-display text-4xl md:text-6xl">
            GANHE ATÉ <br />
            <span className="text-gold">R$ 3.000</span> DE DESCONTO
          </h2>
          <p className="mt-5 text-white/85 max-w-md">
            Resgate seu voucher digital e use na compra do seu próximo seminovo em qualquer loja Lions.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-white/80">
            <li className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4 text-gold" /> Válido para todos os modelos do estoque
            </li>
            <li className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4 text-gold" /> Combinável com financiamento
            </li>
            <li className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4 text-gold" /> Resgate em qualquer uma das 15 lojas
            </li>
          </ul>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="bg-ink p-7 md:p-9 border-l-4 border-gold shadow-2xl"
        >
          <div className="text-display text-2xl text-white mb-1">Resgate seu voucher</div>
          <p className="text-sm text-white/60 mb-6">Preencha e fale com um consultor agora.</p>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary"
            />
            <input
              type="tel"
              placeholder="Telefone com DDD"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-white/5 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary"
            />
            <select
              value={store}
              onChange={(e) => setStore(e.target.value)}
              className="w-full bg-white/5 border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
            >
              <option value="">Selecione uma loja</option>
              {STORES.map((s) => (
                <option key={s.name} value={s.name} className="bg-ink">
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-gold px-6 py-4 text-sm font-bold uppercase tracking-wider text-gold-foreground hover:brightness-110 transition shadow-gold"
          >
            Solicitar voucher
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-4 text-[11px] text-white/50">
            Ou fale agora pelo{" "}
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-gold underline">
              WhatsApp
            </a>
            .
          </p>
        </motion.form>
      </div>
    </section>
  );
};
