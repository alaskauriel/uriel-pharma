import Link from "next/link";
import {
  Boxes,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  PackageSearch,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  Building2,
} from "lucide-react";

const itensMenu = [
  {
    nome: "Dashboard",
    href: "/dashboard",
    icone: LayoutDashboard,
  },
  {
    nome: "Produtos",
    href: "/dashboard/produtos",
    icone: PackageSearch,
  },
  {
    nome: "Estoque",
    href: "/dashboard/estoque",
    icone: Boxes,
  },
  {
    nome: "Clientes",
    href: "/dashboard/clientes",
    icone: Users,
  },
  {
    nome: "Fornecedores",
    href: "/dashboard/fornecedores",
    icone: Building2,
  },
  {
    nome: "Compras",
    href: "/dashboard/compras",
    icone: Truck,
  },
  {
    nome: "Vendas",
    href: "/dashboard/vendas",
    icone: ShoppingCart,
  },
  {
    nome: "Financeiro",
    href: "/dashboard/financeiro",
    icone: CircleDollarSign,
  },
  {
    nome: "Relatórios",
    href: "/dashboard/relatorios",
    icone: ChartNoAxesCombined,
  },
  {
    nome: "Configurações",
    href: "/dashboard/configuracoes",
    icone: Settings,
  },
];

export function AppSidebar() {
  return (
    <aside className="hidden min-h-screen w-64 shrink-0 border-r bg-slate-950 text-white md:block">
      <div className="flex h-20 items-center border-b border-slate-800 px-6">
        <div>
          <p className="text-lg font-bold">Uriel Pharma</p>
          <p className="text-xs text-slate-400">
            Gestão inteligente
          </p>
        </div>
      </div>

      <nav className="space-y-1 p-4">
        {itensMenu.map((item) => {
          const Icone = item.icone;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <Icone className="h-5 w-5" />
              <span>{item.nome}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mx-4 mt-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-5 w-5 text-emerald-400" />

          <div>
            <p className="text-sm font-medium">Ambiente Demo</p>
            <p className="text-xs text-slate-400">Versão 0.1.0</p>
          </div>
        </div>
      </div>
    </aside>
  );
}