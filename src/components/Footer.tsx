import { Facebook, Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import { LionsLogo } from "@/components/LionsLogo";

const cols = [
  {
    title: "Comprar",
    links: [
      { label: "Catálogo", href: "/catalogo" },
      { label: "Tabela Fipe", href: "#fipe" },
      { label: "Financiamento", href: "/financiamento" },
      { label: "Voucher de desconto", href: "#voucher" },
    ],
  },
  {
    title: "Lojas",
    links: [
      { label: "Rio de Janeiro", href: "/lojas" },
      { label: "São Paulo", href: "/lojas" },
      { label: "Agende uma visita", href: "/agende" },
    ],
  },
  {
    title: "Pós-venda",
    links: [
      { label: "Garantia Lions", href: "#pos-venda" },
      { label: "Revisão", href: "#pos-venda" },
      { label: "Atendimento", href: "#pos-venda" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "#" },
      { label: "Política de Privacidade", href: "#" },
      { label: "Termos de uso", href: "#" },
    ],
  },
];

export const Footer = () => {
  return (
    <footer className="bg-background border-t border-white/5 text-white relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      <div className="container-x py-20">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-6">
              <LionsLogo withBadge />
            </Link>
            <p className="text-sm text-white/60 mb-6">
              Seminovos com procedência, garantia e o melhor financiamento. Mais de uma década rugindo no mercado.
            </p>
            <div className="flex gap-3">
              {[
                { Icon: Instagram, href: "https://www.instagram.com/lionsseminovos/" },
                { Icon: Facebook, href: "https://www.facebook.com/lionsseminovos" },
              ].map(({ Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Rede social"
                  className="grid h-10 w-10 place-items-center border border-white/20 hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="text-display text-sm uppercase tracking-widest mb-5 text-primary">
                {col.title}
              </h4>
              <ul className="space-y-3">
                {col.links.map((l) => {
                  const isRoute = l.href.startsWith("/");
                  return (
                    <li key={l.label}>
                      {isRoute ? (
                        <Link to={l.href} className="text-sm text-white/70 hover:text-white transition-colors">
                          {l.label}
                        </Link>
                      ) : (
                        <a href={l.href} className="text-sm text-white/70 hover:text-white transition-colors">
                          {l.label}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <p>© 2025 Lions Seminovos. Site demonstrativo inspirado em lionsseminovos.com.br. Feito por Marcelo Fernandes.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
            <a href="#" className="hover:text-white transition-colors">Termos</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
