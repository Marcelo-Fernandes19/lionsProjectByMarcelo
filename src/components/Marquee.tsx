export const Marquee = () => {
  const items = ["PROCEDÊNCIA", "GARANTIA", "FINANCIAMENTO", "15 LOJAS", "VOUCHER R$3.000", "VISTORIADO"];
  const loop = [...items, ...items, ...items];

  return (
    <div className="bg-primary py-5 overflow-hidden border-y border-ink/20">
      <div className="flex marquee-track whitespace-nowrap">
        {loop.map((t, i) => (
          <span
            key={i}
            className="text-display text-2xl md:text-4xl text-primary-foreground mx-8 flex items-center gap-8"
          >
            {t}
            <span className="inline-block h-2 w-2 rounded-full bg-primary-foreground" />
          </span>
        ))}
      </div>
    </div>
  );
};
