import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, User, Phone, Mail, ArrowRight, CheckCircle2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { STORES } from "@/data/lions";
import visitBg from "@/assets/visit-bg.jpg";
import { toast } from "sonner";

const HOURS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

const Agende = () => {
  const [form, setForm] = useState({
    nome: "",
    telefone: "",
    email: "",
    loja: "",
    data: "",
    horario: "",
  });
  const [sent, setSent] = useState(false);

  const update = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome || !form.telefone || !form.loja || !form.data || !form.horario) {
      toast.error("Preencha todos os campos obrigatórios.");
      return;
    }
    setSent(true);
    toast.success("Visita agendada! Entraremos em contato para confirmar.");
  };

  return (
    <PageShell
      title="Agende sua visita — Lions Seminovos"
      description="Agende uma visita em uma das 15 lojas Lions Seminovos no RJ, SP e EUA. Atendimento exclusivo e humano."
    >
      {/* Hero strip */}
      <section className="relative pt-32 pb-12 overflow-hidden bg-background">
        <div className="container-x relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              Atendimento exclusivo
            </span>
            <h1 className="mt-3 text-display text-5xl md:text-7xl text-white leading-[0.9]">
              Agende sua <br />
              <span className="text-primary text-glow-red">visita.</span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Form + Story */}
      <section className="relative bg-background pb-24">
        <div className="container-x grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-16 items-start">
          {/* FORM */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="glass-dark p-7 md:p-10">
              {sent ? (
                <div className="text-center py-12">
                  <div className="mx-auto mb-6 grid h-16 w-16 place-items-center bg-primary/15 border border-primary/40 rounded-full">
                    <CheckCircle2 className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-display text-3xl text-white">Visita agendada!</h2>
                  <p className="mt-3 text-white/70 max-w-sm mx-auto">
                    Recebemos seu pedido para <strong className="text-white">{form.data}</strong> às{" "}
                    <strong className="text-white">{form.horario}</strong>. Em breve nosso time entra em contato.
                  </p>
                  <button
                    onClick={() => {
                      setSent(false);
                      setForm({ nome: "", telefone: "", email: "", loja: "", data: "", horario: "" });
                    }}
                    className="mt-8 inline-flex items-center gap-2 border border-white/20 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/5 transition"
                  >
                    Agendar outra visita
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h3 className="text-display text-lg text-white border-l-2 border-primary pl-3">
                      Dados pessoais
                    </h3>
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field icon={User} placeholder="Nome completo *" value={form.nome} onChange={(v) => update("nome", v)} />
                      <Field icon={Phone} placeholder="Telefone *" value={form.telefone} onChange={(v) => update("telefone", v)} type="tel" />
                    </div>
                    <div className="mt-3">
                      <Field icon={Mail} placeholder="E-mail" value={form.email} onChange={(v) => update("email", v)} type="email" />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-display text-lg text-white border-l-2 border-primary pl-3">
                      Loja
                    </h3>
                    <div className="mt-5 relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50 z-10 pointer-events-none" />
                      <select
                        value={form.loja}
                        onChange={(e) => update("loja", e.target.value)}
                        className="w-full bg-white/5 border border-white/15 pl-11 pr-4 py-4 text-sm text-white focus:outline-none focus:border-primary appearance-none cursor-pointer"
                      >
                        <option value="" className="bg-background">Loja mais próxima *</option>
                        {STORES.map((s) => (
                          <option key={s.name} value={s.name} className="bg-background">
                            {s.name} — {s.city}/{s.state}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-display text-lg text-white border-l-2 border-primary pl-3">
                      Data e horário
                    </h3>
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field
                        icon={Calendar}
                        placeholder="Data *"
                        value={form.data}
                        onChange={(v) => update("data", v)}
                        type="date"
                      />
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50 z-10 pointer-events-none" />
                        <select
                          value={form.horario}
                          onChange={(e) => update("horario", e.target.value)}
                          className="w-full bg-white/5 border border-white/15 pl-11 pr-4 py-4 text-sm text-white focus:outline-none focus:border-primary appearance-none cursor-pointer"
                        >
                          <option value="" className="bg-background">Horário *</option>
                          {HOURS.map((h) => (
                            <option key={h} value={h} className="bg-background">{h}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="group w-full inline-flex items-center justify-center gap-3 bg-primary py-4 text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground hover:bg-primary/90 transition-all shadow-cta"
                  >
                    Agendar visita
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </form>
              )}
            </div>
          </motion.div>

          {/* STORY */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative min-h-[500px] lg:min-h-[640px] overflow-hidden"
          >
            <img
              src={visitBg}
              alt="Atendimento Lions Seminovos"
              width={1920}
              height={1280}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/60 to-transparent" />

            <div className="relative z-10 h-full flex flex-col justify-end p-8 md:p-12">
              <h2 className="text-display text-3xl md:text-5xl text-white leading-[0.9]">
                A LIONS ESTÁ COM <span className="text-primary text-glow-red">VOCÊ</span> EM CADA ENCONTRO.
              </h2>
              <p className="mt-6 text-white/75 text-base md:text-lg leading-relaxed max-w-xl">
                Cada visita é pensada para você. Um momento exclusivo, com atendimento humano e atenção
                aos detalhes que realmente importam. Aqui, você não é apenas mais um horário na agenda —
                é alguém com planos, dúvidas e expectativas que merecem ser respeitadas.
              </p>
              <p className="mt-4 text-white/60 text-sm md:text-base max-w-xl">
                Agende quando for melhor para você. Estamos prontos para receber, ouvir e ajudar no que for preciso.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </PageShell>
  );
};

type FieldProps = {
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
};

const Field = ({ icon: Icon, placeholder, value, onChange, type = "text" }: FieldProps) => (
  <div className="relative">
    <Icon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50 pointer-events-none" />
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-white/5 border border-white/15 pl-11 pr-4 py-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary"
    />
  </div>
);

export default Agende;
