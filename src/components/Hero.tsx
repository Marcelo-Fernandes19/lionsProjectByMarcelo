import { motion, useScroll, useTransform, useSpring, MotionValue, useMotionValueEvent } from "framer-motion";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import showroom1 from "@/assets/showroom-1.jpg";
import showroom2 from "@/assets/showroom-2.jpg";
import showroom3 from "@/assets/showroom-3.jpg";
import { WHATSAPP_URL } from "@/data/lions";

type Slide = {
  img: string;
  eyebrow: string;
  title: string;
  accent: string;
  rest: string;
  desc: string;
  cta: { type: "catalog" | "voucher" | "finance" };
};

const SLIDES: Slide[] = [
  {
    img: showroom1,
    eyebrow: "Seminovos selecionados",
    title: "O CARRO",
    accent: "QUE RUGE",
    rest: "POR VOCÊ.",
    desc: "Mais de 500 seminovos vistoriados em 15 lojas no RJ, SP e EUA. Procedência, garantia e financiamento em até 60x.",
    cta: { type: "catalog" },
  },
  {
    img: showroom2,
    eyebrow: "Voucher de R$ 3.000",
    title: "DESCONTO",
    accent: "EXCLUSIVO",
    rest: "PRA VOCÊ.",
    desc: "Resgate seu voucher de até R$ 3.000 e use na compra do seu próximo seminovo Lions.",
    cta: { type: "voucher" },
  },
  {
    img: showroom3,
    eyebrow: "Financiamento facilitado",
    title: "ENTRADA",
    accent: "FACILITADA",
    rest: "EM 60X.",
    desc: "Aprovação rápida, parcelas que cabem no bolso e atendimento humano em todas as nossas lojas.",
    cta: { type: "finance" },
  },
];

export const Hero = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  const total = SLIDES.length;

  const statsOpacity = useTransform(smooth, [0, 0.15], [1, 0]);
  const statsY = useTransform(smooth, [0, 0.15], [0, 30]);
  const cueOpacity = useTransform(smooth, [0, 0.05], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative w-full bg-background text-white"
      style={{ height: `${total * 100}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {SLIDES.map((s, i) => (
          <HeroSlide key={i} slide={s} index={i} total={total} progress={smooth} />
        ))}

        {/* Slide indicator */}
        <div className="absolute right-6 md:right-10 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
          {SLIDES.map((_, i) => (
            <SlideDot key={i} index={i} total={total} progress={smooth} />
          ))}
        </div>

        {/* Stats */}
        <motion.div
          className="absolute bottom-10 left-0 right-0 z-10"
          style={{ opacity: statsOpacity, y: statsY }}
        >
          <div className="container-x">
            <div className="grid grid-cols-3 gap-6 max-w-xl border-t border-white/15 pt-6">
              {[
                { v: "11", l: "Lojas RJ + SP" },
                { v: "500+", l: "Seminovos" },
                { v: "100%", l: "Vistoriados" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-display text-3xl text-primary">{s.v}</div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-white/55 mt-1">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-white/50"
          style={{ opacity: cueOpacity }}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </div>
    </section>
  );
};

// ───────────── Slide ─────────────

type SlideProps = {
  slide: Slide;
  index: number;
  total: number;
  progress: MotionValue<number>;
};

const HeroSlide = ({ slide, index, total, progress }: SlideProps) => {
  const start = index / total;
  const end = (index + 1) / total;
  const mid = (start + end) / 2;

  const [active, setActive] = useState(index === 0);
  useMotionValueEvent(progress, "change", (value) => {
    const activeIndex = Math.min(total - 1, Math.max(0, Math.floor(value * total + 0.5)));
    setActive(activeIndex === index);
  });

  const isFirst = index === 0;
  const isLast = index === total - 1;

  const opacity = useTransform(
    progress,
    [Math.max(0, start - 0.08), start + 0.05, end - 0.05, Math.min(1, end + 0.08)],
    isFirst ? [1, 1, 1, 0] : isLast ? [0, 1, 1, 1] : [0, 1, 1, 0]
  );
  const scale = useTransform(progress, [start, end], [1.15, 1]);
  const y = useTransform(progress, [start, end], ["0%", "-8%"]);
  const textY = useTransform(progress, [start, mid, end], [80, 0, -80]);
  const textOpacity = useTransform(
    progress,
    [start, start + 0.05, end - 0.05, end],
    [0, 1, 1, 0]
  );

  return (
    <div className="absolute inset-0" style={{ pointerEvents: active ? "auto" : "none", zIndex: active ? 20 : 10 }}>
      <motion.img
        src={slide.img}
        alt={`Showroom Lions Seminovos — cena ${index + 1}`}
        width={1920}
        height={1280}
        loading={!isFirst ? "lazy" : undefined}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ opacity, scale, y }}
      />
      <motion.div
        className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/30"
        style={{ opacity }}
      />
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-background/85 via-background/30 to-transparent"
        style={{ opacity }}
      />

      <motion.div
        className="absolute inset-0 z-10 flex items-center"
        style={{ opacity: textOpacity, y: textY }}
      >
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-foreground">
              <ShieldCheck className="h-3 w-3" /> {slide.eyebrow}
            </span>
            <h1 className="mt-6 text-display text-5xl md:text-7xl lg:text-[120px] leading-[0.85]">
              {slide.title} <br />
              <span className="text-primary text-glow-red">{slide.accent}</span> <br />
              {slide.rest}
            </h1>
            <p className="mt-7 max-w-md text-base md:text-lg text-white/75">{slide.desc}</p>

            {slide.cta.type === "catalog" && (
              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  to="/catalogo"
                  className="group inline-flex items-center gap-3 bg-primary px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground transition-all hover:bg-primary/90 shadow-cta"
                >
                  Ver catálogo
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 border border-white/25 glass-dark px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white transition-all hover:bg-white/10"
                >
                  Falar pelo WhatsApp
                </a>
              </div>
            )}

            {slide.cta.type === "voucher" && (
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 inline-flex items-center gap-3 bg-white px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-background hover:bg-white/90 transition-all"
              >
                Resgatar voucher
                <ArrowRight className="h-4 w-4" />
              </a>
            )}

            {slide.cta.type === "finance" && (
              <Link
                to="/financiamento"
                className="mt-10 inline-flex items-center gap-3 bg-primary px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground hover:bg-primary/90 transition-all shadow-cta"
              >
                Simular financiamento
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ───────────── Slide indicator dot ─────────────

type DotProps = { index: number; total: number; progress: MotionValue<number> };

const SlideDot = ({ index, total, progress }: DotProps) => {
  const start = index / total;
  const end = (index + 1) / total;
  const h = useTransform(progress, [start, end], ["8px", "40px"]);
  const bg = useTransform(
    progress,
    [start - 0.05, start, end, end + 0.05],
    ["hsl(0 0% 100% / 0.3)", "hsl(0 85% 50%)", "hsl(0 85% 50%)", "hsl(0 0% 100% / 0.3)"]
  );
  return <motion.span className="w-[3px] rounded-full" style={{ height: h, background: bg }} />;
};
