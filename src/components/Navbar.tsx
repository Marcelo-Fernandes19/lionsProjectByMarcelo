import { Menu, X, Instagram, Facebook } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { NAV_ITEMS, WHATSAPP_URL } from "@/data/lions";
import { LionsLogo } from "@/components/LionsLogo";

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const renderLink = (item: { label: string; href: string }, mobile = false) => {
    const isRoute = item.href.startsWith("/");
    const active = isRoute && pathname === item.href;
    const baseClass = mobile
      ? `py-3 text-base font-medium border-b border-white/10 last:border-0 ${active ? "text-primary" : "text-white"}`
      : `text-[13px] font-medium tracking-wide transition-colors relative ${
          active ? "text-primary" : "text-white/85 hover:text-white"
        }`;

    const content = (
      <>
        {item.label}
        {!mobile && (
          <span
            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 h-[2px] bg-primary transition-all duration-300 ${
              active ? "w-6" : "w-0 group-hover:w-6"
            }`}
          />
        )}
      </>
    );

    if (isRoute) {
      return (
        <Link
          key={item.label}
          to={item.href}
          onClick={() => setOpen(false)}
          className={`${baseClass} ${!mobile ? "group" : ""}`}
        >
          {content}
        </Link>
      );
    }
    return (
      <a key={item.label} href={item.href} onClick={() => setOpen(false)} className={`${baseClass} ${!mobile ? "group" : ""}`}>
        {content}
      </a>
    );
  };

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-500 ${
        scrolled ? "bg-background/85 backdrop-blur-xl border-b border-white/5" : "bg-gradient-to-b from-background via-background/70 to-transparent"
      }`}
    >
      <div className="container-x flex h-20 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="shrink-0" aria-label="Lions Seminovos — início">
          <LionsLogo withBadge />
        </Link>

        {/* Center nav */}
        <nav className="hidden lg:flex items-center gap-9 absolute left-1/2 -translate-x-1/2">
          {NAV_ITEMS.map((item) => renderLink(item))}
        </nav>

        {/* Right side: social + CTA */}
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex items-center gap-2">
            <a
              href="https://www.instagram.com/lionsseminovos/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/80 hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://www.facebook.com/lionsseminovos"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/80 hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all"
            >
              <Facebook className="h-4 w-4" />
            </a>
          </div>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary/90 transition-all hover:shadow-cta"
          >
            Quero comprar
          </a>

          <button
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen(!open)}
            className="lg:hidden grid h-10 w-10 place-items-center text-white"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/10 bg-background/95 backdrop-blur-xl">
          <nav className="container-x flex flex-col py-4">
            {NAV_ITEMS.map((item) => renderLink(item, true))}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center gap-2 bg-primary px-4 py-3 text-sm font-bold uppercase tracking-wider text-primary-foreground"
            >
              Quero comprar
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
