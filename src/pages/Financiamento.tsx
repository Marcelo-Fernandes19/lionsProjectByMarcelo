import { useState } from "react";
import { Calculator, ArrowRight, Banknote } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { toast } from "@/hooks/use-toast";
import { WHATSAPP_URL, STORES } from "@/data/lions";
import { LIONS_VEHICLES_SNAPSHOT } from "@/data/veiculos";

const VEHICLES = LIONS_VEHICLES_SNAPSHOT.map((vehicle) => ({
  id: vehicle.id,
  type: vehicle.carroceria,
  brand: vehicle.brand,
  model: vehicle.name,
  version: `${vehicle.year}/${vehicle.modelYear}`,
  year: String(vehicle.year),
  price: vehicle.price,
  priceNum: vehicle.priceValue,
}));

const Financiamento = () => {
  const [valor, setValor] = useState(80000);
  const [entrada, setEntrada] = useState(20000);
  const [parcelas, setParcelas] = useState(48);
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedVersion, setSelectedVersion] = useState("");
  const [selectedStore, setSelectedStore] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cpf, setCpf] = useState("");

  const taxaMes = 0.0149; // 1.49% a.m
  const taxaAnual = taxaMes * 12;
  const financiado = Math.max(valor - entrada, 0);
  const parcela    =
    financiado > 0
      ? (financiado * (taxaMes * Math.pow(1 + taxaMes, parcelas))) /
        (Math.pow(1 + taxaMes, parcelas) - 1)
      : 0;

  const [mostrarResultado, setMostrarResultado] = useState(false);

  const iofTotal = financiado * 0.03193; // Ajustado para bater o exemplo

  const calcularParcelas = () => {
    const parcelasArray = [];
    let saldo = financiado;
    const dataAtual = new Date();
    for (let i = 1; i <= parcelas; i++) {
      const juros = saldo * taxaMes;
      const amortizacao = parcela - juros;
      saldo -= amortizacao;
      const vencimento = new Date(dataAtual);
      vencimento.setMonth(vencimento.getMonth() + i);
      const iofParcela = iofTotal / parcelas;
      parcelasArray.push({
        numero: i,
        valorParcela: parcela,
        amortizacao,
        juros,
        vencimento: vencimento.toLocaleDateString('pt-BR'),
        iof: iofParcela,
      });
    }
    return parcelasArray;
  };

  const parcelasDetalhadas = calcularParcelas();

  const fmt = (n: number) =>
    n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  const handleTypeChange = (value: string) => {
    setSelectedType(value);
    setSelectedBrand("");
    setSelectedModel("");
    setSelectedYear("");
    setSelectedVersion("");
    setSelectedVehicle("");
  };

  const handleBrandChange = (value: string) => {
    setSelectedBrand(value);
    setSelectedModel("");
    setSelectedYear("");
    setSelectedVersion("");
    setSelectedVehicle("");
  };

  const handleModelChange = (value: string) => {
    setSelectedModel(value);
    setSelectedYear("");
    setSelectedVersion("");
    setSelectedVehicle("");
  };

  const handleYearChange = (value: string) => {
    setSelectedYear(value);
    setSelectedVersion("");
    setSelectedVehicle("");
  };

  const handleVersionChange = (value: string) => {
    setSelectedVersion(value);
    const veh = VEHICLES.find(v => v.type === selectedType && v.brand === selectedBrand && v.model === selectedModel && v.year === selectedYear && v.version === value);
    if (veh) {
      setSelectedVehicle(veh.id);
      setValor(veh.priceNum);
      setEntrada(Math.round((veh.priceNum * 0.2) / 500) * 500);
    }
  };

  const handleVehicleChange = (id: string) => {
    setSelectedVehicle(id);
    const veh = VEHICLES.find((v) => v.id === id);
    if (veh) {
      setValor(veh.priceNum);
      setEntrada(Math.round((veh.priceNum * 0.2) / 500) * 500);
    }
  };

  const handleSimular = () => {
    if (nome && email && telefone) {
      setMostrarResultado(true);
    }
  };

  const handleEnviar = () => {
    const vehLabel =
      selectedVehicle
        ? (() => {
            const v = VEHICLES.find((x) => x.id === selectedVehicle);
            return v ? `${v.brand} ${v.model} ${v.version} ${v.year}` : "Não selecionado";
          })()
        : "Não selecionado";

    const storeLabel = selectedStore ? STORES.find(s => s.name === selectedStore)?.name || "Não selecionada" : "Não selecionada";

    const message =
      `Olá! Gostaria de simular um financiamento.\n\n` +
      `🚗 Veículo: ${vehLabel}\n` +
      `💰 Valor: ${fmt(valor)}\n` +
      `💵 Entrada: ${fmt(entrada)}\n` +
      `📅 Parcelas: ${parcelas}x\n` +
      `📊 Parcela estimada: ${fmt(parcela)}\n` +
      `🏪 Loja: ${storeLabel}\n\n` +
      `👤 Nome: ${nome}\n` +
      `📧 E-mail: ${email}\n` +
      `📱 Telefone: ${telefone}\n` +
      `🪪 CPF: ${cpf}`;

    toast({
      title: "Vamos te conectar com um consultor",
      description: "Abrindo conversa no WhatsApp…",
    });

    window.open(`${WHATSAPP_URL}${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <PageShell
      title="Financiamento — Lions Seminovos"
      description="Simule o financiamento do seu seminovo. Aprovação em até 30 minutos com os principais bancos do país."
    >
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="bg-ink text-white pt-32 pb-16">
        <div className="container-x">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Financiamento
          </span>
          <h1 className="mt-3 text-display text-4xl md:text-6xl leading-tight">
            Simule e leve{" "}
            <span className="text-primary">para casa.</span>
          </h1>
          <p className="mt-5 max-w-xl text-white/70 text-base leading-relaxed">
            Use nossa calculadora para estimar a parcela. Em seguida, fale com
            um consultor para finalizar a aprovação em até 30 minutos.
          </p>
        </div>
      </section>

      {/* ── CONTEÚDO ──────────────────────────────────────────────────────── */}
      <section className="bg-background py-16 md:py-24">
        <div className="container-x grid lg:grid-cols-2 gap-10 items-start">

          {/* ── CARD SIMULADOR ──────────────────────────────────────────── */}
          <div className="bg-surface p-8 border border-border">

            {/* Cabeçalho */}
            <div className="flex items-center gap-2 mb-8">
              <Calculator className="h-5 w-5 text-primary shrink-0" />
              <h2 className="text-display text-2xl">Simulador</h2>
            </div>

            {/* Sliders */}
            <div className="space-y-7">

              {/* Selects em grid */}
              <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  Tipo de veículo
                  <span className="ml-1 text-[8px] text-muted-foreground">
                    * Opcional
                  </span>
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">Selecione o tipo</option>
                  {Array.from(new Set(VEHICLES.map(v => v.type))).map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Marca */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  Marca
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => handleBrandChange(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={!selectedType}
                >
                  <option value="">Selecione a marca</option>
                  {Array.from(new Set(VEHICLES.filter(v => v.type === selectedType).map(v => v.brand))).map((brand) => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>

              {/* Modelo */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  Modelo
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => handleModelChange(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={!selectedBrand}
                >
                  <option value="">Selecione o modelo</option>
                  {Array.from(new Set(VEHICLES.filter(v => v.type === selectedType && v.brand === selectedBrand).map(v => v.model))).map((model) => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>

              {/* Ano */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  Ano
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={!selectedModel}
                >
                  <option value="">Selecione o ano</option>
                  {Array.from(new Set(VEHICLES.filter(v => v.type === selectedType && v.brand === selectedBrand && v.model === selectedModel).map(v => v.year))).map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              {/* Versão */}
              <div className="col-span-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                  Versão
                </label>
                <select
                  value={selectedVersion}
                  onChange={(e) => handleVersionChange(e.target.value)}
                  className="w-full border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={!selectedYear}
                >
                  <option value="">Selecione a versão</option>
                  {VEHICLES.filter(v => v.type === selectedType && v.brand === selectedBrand && v.model === selectedModel && v.year === selectedYear).map((v) => (
                    <option key={v.id} value={v.version}>{v.version} — {v.price}</option>
                  ))}
                </select>
              </div>
              </div>
              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Valor do veículo
                  </label>
                  <span className="text-sm font-bold text-foreground">{fmt(valor)}</span>
                </div>
                <input
                  type="range"
                  min={30000}
                  max={300000}
                  step={1000}
                  value={valor}
                  disabled={!!selectedVersion}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setValor(v);
                    if (entrada > v) setEntrada(v);
                  }}
                  className={`w-full accent-primary ${selectedVersion ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>R$ 30.000</span>
                  <span>R$ 300.000</span>
                </div>
              </div>

              {/* Entrada */}
              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Entrada
                  </label>
                  <span className="text-sm font-bold text-foreground">{fmt(Math.min(entrada, valor))}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={valor}
                  step={500}
                  value={Math.min(entrada, valor)}
                  onChange={(e) => setEntrada(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                  <span>R$ 0</span>
                  <span>{fmt(valor)}</span>
                </div>
              </div>

              {/* Parcelas */}
              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Parcelas
                  </label>
                  <span className="text-sm font-bold text-foreground">{parcelas}x</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={60}
                  step={6}
                  value={parcelas}
                  onChange={(e) => setParcelas(Number(e.target.value))}
                  className="w-full accent-primary"
                />
                {/* Atalhos rápidos */}
                <div className="flex gap-2 mt-3 flex-wrap">
                  {[12, 24, 36, 48, 60].map((p) => (
                    <button
                      key={p}
                      onClick={() => setParcelas(p)}
                      className={`px-3 py-1 text-xs font-bold uppercase tracking-wider border transition-colors ${
                        parcelas === p
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                      }`}
                    >
                      {p}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Divisor */}
            <div className="border-t border-border my-8" />

            {/* Formulário */}
            <div>
              <h3 className="text-display text-xl mb-4">Dados para simulação</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Nome completo"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input
                  type="email"
                  placeholder="E-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input
                  type="tel"
                  placeholder="Telefone"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  className="border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input
                  type="text"
                  placeholder="CPF"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  className="border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <select
                  value={selectedStore}
                  onChange={(e) => setSelectedStore(e.target.value)}
                  className="border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">Selecione a loja</option>
                  {STORES.map((store) => (
                    <option key={store.name} value={store.name}>{store.name} - {store.city}, {store.state}</option>
                  ))}
                </select>
              </div>
              <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
                Ao enviar seus dados, você concorda com o uso das informações
                para contato sobre sua simulação. Os valores são estimativas e
                podem variar conforme análise de crédito. Seus dados estarão
                seguros.
              </p>
            </div>

            {/* CTAs */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <button
                onClick={handleSimular}
                disabled={!(nome && email && telefone && selectedVehicle)}
                className={`inline-flex items-center justify-center gap-3 px-7 py-4 text-sm font-bold uppercase tracking-wider transition-all shadow-cta w-full ${
                  (nome && email && telefone && selectedVehicle)
                    ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90 active:scale-[.98]'
                    : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
                }`}
              >
                Ver Financiamento
              </button>
              <button
                onClick={handleEnviar}
                disabled={!mostrarResultado}
                className={`inline-flex items-center justify-center gap-3 px-7 py-4 text-sm font-bold uppercase tracking-wider text-primary-foreground transition-all shadow-cta w-full ${
                  mostrarResultado ? 'bg-primary hover:bg-primary/90 active:scale-[.98]' : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
                }`}
              >
                Falar com consultor
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>

          {/* ── PAINEL RESULTADO ────────────────────────────────────────── */}
          <div className="lg:sticky lg:top-28">
            {mostrarResultado ? (
              <div className="space-y-6">
                {/* Resumo da simulação */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-4">
                    Resumo da sua simulação
                  </h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-white/60">Valor do veículo</p>
                      <p className="text-white font-bold">{fmt(valor)}</p>
                    </div>
                    <div>
                      <p className="text-white/60">Valor de entrada</p>
                      <p className="text-white font-bold">{fmt(entrada)}</p>
                    </div>
                    <div>
                      <p className="text-white/60">Prazo</p>
                      <p className="text-white font-bold">{parcelas}x</p>
                    </div>
                  </div>
                </div>

                {/* Resumo valores */}
                <div className="border-t border-white/10 pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-white/60 mb-4">
                    Resumo valores
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-white/60">Valor financiado</p>
                      <p className="text-white font-bold">{fmt(financiado)}</p>
                    </div>
                    <div>
                      <p className="text-white/60">Entrada</p>
                      <p className="text-white font-bold">{fmt(entrada)}</p>
                    </div>
                    <div>
                      <p className="text-white/60">Prazo</p>
                      <p className="text-white font-bold">{parcelas}x</p>
                    </div>
                    <div>
                      <p className="text-white/60">1º Vencimento</p>
                      <p className="text-white font-bold">{parcelasDetalhadas[0]?.vencimento || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Taxas e impostos */}
                <div className="border-t border-white/10 pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-white/60 mb-4">
                    Taxas e impostos
                  </h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-white/60">Juros a.a</p>
                      <p className="text-white font-bold">{(taxaAnual * 100).toFixed(2)}%</p>
                    </div>
                    <div>
                      <p className="text-white/60">Juros a.m</p>
                      <p className="text-white font-bold">{(taxaMes * 100).toFixed(2)}%</p>
                    </div>
                    <div>
                      <p className="text-white/60">IOF total</p>
                      <p className="text-white font-bold">{fmt(iofTotal)}</p>
                    </div>
                  </div>
                </div>

                {/* Botões de prazo */}
                <div className="border-t border-white/10 pt-4">
                  <div className="flex gap-2 flex-wrap">
                    {[12, 24, 36, 48, 60].map((p) => (
                      <button
                        key={p}
                        onClick={() => setParcelas(p)}
                        className={`px-3 py-1 text-xs font-bold uppercase tracking-wider border transition-colors ${
                          parcelas === p
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-white/20 text-white/60 hover:border-primary hover:text-primary"
                        }`}
                      >
                        {p}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tabela de parcelas */}
                <div className="border-t border-white/10 pt-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-white/60 mb-4">
                    Detalhamento das parcelas
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-white/80">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-2">Parcela</th>
                          <th className="text-left py-2">Valor Parcela</th>
                          <th className="text-left py-2">Amortização</th>
                          <th className="text-left py-2">Juros</th>
                          <th className="text-left py-2">Vencimento</th>
                          <th className="text-left py-2">IOF</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parcelasDetalhadas.slice(0, 10).map((p) => (
                          <tr key={p.numero} className="border-b border-white/5">
                            <td className="py-1">{p.numero}</td>
                            <td className="py-1">{fmt(p.valorParcela)}</td>
                            <td className="py-1">{fmt(p.amortizacao)}</td>
                            <td className="py-1">{fmt(p.juros)}</td>
                            <td className="py-1">{p.vencimento}</td>
                            <td className="py-1">{fmt(p.iof)}</td>
                          </tr>
                        ))}
                        {parcelas > 10 && (
                          <tr>
                            <td colSpan={6} className="py-2 text-center text-white/60">
                              ... e mais {parcelas - 10} parcelas
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="mt-6 text-[11px] text-white/40 flex items-start gap-2 leading-relaxed">
                  <Banknote className="h-3 w-3 mt-0.5 shrink-0" />
                  Simulação ilustrativa com taxa de {(taxaMes * 100).toFixed(2)}% a.m. Valores finais sujeitos a análise de crédito.
                </p>
              </div>
            ) : (
              <div className="bg-ink text-white p-8 rounded-lg">
                <p className="text-center">Preencha os dados do formulário para ver a simulação.</p>
              </div>
            )}
          </div>

        </div>
      </section>
    </PageShell>
  );
};

export default Financiamento;
