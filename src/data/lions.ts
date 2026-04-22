import suvImg from "@/assets/seminovo-suv.jpg";
import sedanImg from "@/assets/seminovo-sedan.jpg";
import hatchImg from "@/assets/seminovo-hatch.jpg";
import pickupImg from "@/assets/seminovo-pickup.jpg";

export const WHATSAPP_URL =
  "https://wa.me/558004540505?text=Ol%C3%A1%2C%20vim%20pelo%20site%20da%20Lions%20Seminovos%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.";

export const NAV_ITEMS = [
  { label: "Financiamento", href: "/financiamento" },
  { label: "Fipe", href: "#fipe" },
  { label: "Lojas", href: "/lojas" },
  { label: "Pós venda", href: "#pos-venda" },
  { label: "Catálogo", href: "/catalogo" },
  { label: "Assistente de escolha com IA", href: "/assistente" },
  { label: "Agende uma visita", href: "/agende" },
];

export const STORES = [
  { name: "Lions Nova Iguaçu", city: "Nova Iguaçu", state: "RJ" },
  { name: "Lions Duque de Caxias", city: "Duque de Caxias", state: "RJ" },
  { name: "Lions Intendente Magalhães", city: "Rio de Janeiro", state: "RJ" },
  { name: "Lions Niterói", city: "Niterói", state: "RJ" },
  { name: "Lions Barra Mansa", city: "Barra Mansa", state: "RJ" },
  { name: "Lions Campo Grande", city: "Rio de Janeiro", state: "RJ" },
  { name: "Lions Vila Prudente", city: "São Paulo", state: "SP" },
  { name: "Lions Osasco", city: "Osasco", state: "SP" },
  { name: "Lions Santo Amaro", city: "São Paulo", state: "SP" },
  { name: "Lions São Bernardo do Campo", city: "São Bernardo do Campo", state: "SP" },
  { name: "Lions São Miguel", city: "São Paulo", state: "SP" },
];

export const VEHICLES = [
  {
    id: "suv-compass",
    name: "SUV Compacto",
    brand: "Premium",
    year: "2022/2023",
    km: "32.450",
    price: "R$ 124.900",
    img: suvImg,
    tag: "Top vendas",
    transmission: "Automático",
    fuel: "Flex",
  },
  {
    id: "sedan-luxo",
    name: "Sedan Executivo",
    brand: "Black Edition",
    year: "2021/2022",
    km: "48.900",
    price: "R$ 98.500",
    img: sedanImg,
    tag: "Único dono",
    transmission: "Automático",
    fuel: "Flex",
  },
  {
    id: "hatch-red",
    name: "Hatch Compacto",
    brand: "Sport",
    year: "2023/2024",
    km: "18.200",
    price: "R$ 76.990",
    img: hatchImg,
    tag: "Seminovo",
    transmission: "Manual",
    fuel: "Flex",
  },
  {
    id: "pickup-4x4",
    name: "Picape 4x4",
    brand: "Off-Road",
    year: "2022/2023",
    km: "55.700",
    price: "R$ 189.900",
    img: pickupImg,
    tag: "4x4",
    transmission: "Automático",
    fuel: "Diesel",
  },
];
