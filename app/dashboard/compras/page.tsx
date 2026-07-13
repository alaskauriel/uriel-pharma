import Link from "next/link";
import { Plus } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";

const estiloStatus: Record<string, string> = {
  ABERTA: "bg-blue-50 text-blue-700",
  PARCIAL: "bg-amber-50 text-amber-700",
  RECEBIDA: "bg-emerald-50 text-emerald-700",
  CANCELADA: "bg-slate-100 text-slate-600",
};

export default async function ComprasPage() {
  const usuario = await obterUsuarioDaSessao();
  const compras = await prisma.compra.findMany({
    where: { empresaId: usuario.empresaId },
    include: { fornecedor: true, itens: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-3xl font-bold text-slate-900">Compras</h1><p className="mt-1 text-slate-500">Pedidos, recebimentos e entradas de estoque.</p></div>
        <div className="flex gap-2"><Link href="/dashboard/fornecedores" className="inline-flex h-9 items-center rounded-lg border px-4 text-sm font-medium hover:bg-slate-50">Fornecedores</Link><Link href="/dashboard/compras/novo" className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800"><Plus className="h-4 w-4" />Nova compra</Link></div>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {compras.length === 0 ? <div className="p-12 text-center text-slate-500">Nenhum pedido de compra cadastrado.</div> : <div className="overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr><th className="px-6 py-3 text-left text-sm">Pedido</th><th className="px-6 py-3 text-left text-sm">Fornecedor</th><th className="px-6 py-3 text-left text-sm">Data</th><th className="px-6 py-3 text-left text-sm">Total</th><th className="px-6 py-3 text-left text-sm">Status</th><th className="px-6 py-3 text-right text-sm">Ação</th></tr></thead><tbody>{compras.map((compra) => {
          const total = compra.itens.reduce((s, i) => s + Number(i.precoUnitario) * i.quantidade, 0);
          return <tr key={compra.id} className="border-t"><td className="px-6 py-4 font-semibold text-slate-900">#{String(compra.numero).padStart(5, "0")}</td><td className="px-6 py-4 text-slate-600">{compra.fornecedor.nomeFantasia || compra.fornecedor.razaoSocial}</td><td className="px-6 py-4 text-slate-600">{compra.createdAt.toLocaleDateString("pt-BR")}</td><td className="px-6 py-4 text-slate-600">{total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td><td className="px-6 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${estiloStatus[compra.status]}`}>{compra.status}</span></td><td className="px-6 py-4 text-right"><Link href={`/dashboard/compras/${compra.id}`} className="inline-flex h-8 items-center rounded-md border px-3 text-sm hover:bg-slate-50">Abrir</Link></td></tr>;
        })}</tbody></table></div>}
      </div>
    </section>
  );
}
