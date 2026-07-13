import Link from "next/link";
import { notFound } from "next/navigation";

import { cancelarCompra } from "@/modules/compras/actions";
import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";

type Props = { params: Promise<{ id: string }> };

export default async function CompraDetalhePage({ params }: Props) {
  const { id } = await params;
  const usuario = await obterUsuarioDaSessao();
  const compra = await prisma.compra.findFirst({
    where: { id, empresaId: usuario.empresaId },
    include: { fornecedor: true, usuario: true, itens: { include: { produto: true } }, recebimentos: { include: { itens: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!compra) notFound();
  const total = compra.itens.reduce((s, i) => s + Number(i.precoUnitario) * i.quantidade, 0);
  const pendentes = compra.itens.filter((i) => i.quantidadeRecebida < i.quantidade);

  return <section className="space-y-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-3xl font-bold text-slate-900">Pedido #{String(compra.numero).padStart(5, "0")}</h1><p className="mt-1 text-slate-500">{compra.fornecedor.nomeFantasia || compra.fornecedor.razaoSocial} · {compra.status}</p></div><div className="flex gap-2">{pendentes.length > 0 && ["ABERTA", "PARCIAL"].includes(compra.status) ? <Link href={`/dashboard/compras/${compra.id}/receber`} className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700">Receber mercadoria</Link> : null}{["ABERTA", "PARCIAL"].includes(compra.status) ? <form action={cancelarCompra.bind(null, compra.id)}><button className="inline-flex h-9 items-center rounded-lg border border-red-200 px-4 text-sm font-medium text-red-600 hover:bg-red-50">Cancelar pedido</button></form> : null}</div></div>
  <div className="grid gap-4 md:grid-cols-4"><div className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Status</p><p className="mt-2 font-bold">{compra.status}</p></div><div className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Itens</p><p className="mt-2 text-2xl font-bold">{compra.itens.length}</p></div><div className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Recebimentos</p><p className="mt-2 text-2xl font-bold">{compra.recebimentos.length}</p></div><div className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Total</p><p className="mt-2 font-bold">{total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p></div></div>
  <div className="overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="border-b px-6 py-4"><h2 className="font-semibold">Itens do pedido</h2></div><div className="overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr><th className="px-6 py-3 text-left text-sm">Produto</th><th className="px-6 py-3 text-left text-sm">Pedido</th><th className="px-6 py-3 text-left text-sm">Recebido</th><th className="px-6 py-3 text-left text-sm">Pendente</th><th className="px-6 py-3 text-right text-sm">Subtotal</th></tr></thead><tbody>{compra.itens.map((item) => <tr key={item.id} className="border-t"><td className="px-6 py-4 font-medium">{item.produto.nome}</td><td className="px-6 py-4">{item.quantidade}</td><td className="px-6 py-4">{item.quantidadeRecebida}</td><td className="px-6 py-4">{item.quantidade - item.quantidadeRecebida}</td><td className="px-6 py-4 text-right">{(Number(item.precoUnitario) * item.quantidade).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td></tr>)}</tbody></table></div></div>
  {compra.observacoes ? <div className="rounded-2xl border bg-white p-6 shadow-sm"><h2 className="font-semibold">Observações</h2><p className="mt-2 text-sm text-slate-600">{compra.observacoes}</p></div> : null}
  <Link href="/dashboard/compras" className="text-sm font-medium text-slate-600 hover:underline">Voltar para compras</Link></section>;
}
