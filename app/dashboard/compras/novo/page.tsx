import Link from "next/link";

import { CompraForm } from "@/components/compras/compra-form";
import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";

export default async function NovaCompraPage() {
  const usuario = await obterUsuarioDaSessao();
  const [fornecedores, produtos] = await Promise.all([
    prisma.fornecedor.findMany({ where: { empresaId: usuario.empresaId, ativo: true }, orderBy: { razaoSocial: "asc" }, select: { id: true, razaoSocial: true, nomeFantasia: true } }),
    prisma.produto.findMany({ where: { empresaId: usuario.empresaId }, orderBy: { nome: "asc" }, select: { id: true, nome: true, precoCompra: true } }),
  ]);

  return <section className="space-y-6"><div><h1 className="text-3xl font-bold text-slate-900">Novo pedido de compra</h1><p className="mt-1 text-slate-500">Monte o pedido e depois registre o recebimento dos lotes.</p></div>{fornecedores.length === 0 ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Cadastre um fornecedor antes de criar a compra. <Link href="/dashboard/fornecedores/novo" className="font-semibold underline">Cadastrar fornecedor</Link></div> : null}{produtos.length === 0 ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Cadastre um produto antes de criar a compra.</div> : null}<CompraForm fornecedores={fornecedores.map((f) => ({ id: f.id, nome: f.nomeFantasia || f.razaoSocial }))} produtos={produtos.map((p) => ({ id: p.id, nome: p.nome, precoCompra: Number(p.precoCompra) }))} /></section>;
}
