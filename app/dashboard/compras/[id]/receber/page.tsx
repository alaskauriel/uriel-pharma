import { notFound } from "next/navigation";

import { RecebimentoForm } from "@/components/compras/recebimento-form";
import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";

type Props = { params: Promise<{ id: string }> };

export default async function ReceberCompraPage({ params }: Props) {
  const { id } = await params;
  const usuario = await obterUsuarioDaSessao();
  const compra = await prisma.compra.findFirst({ where: { id, empresaId: usuario.empresaId, status: { in: ["ABERTA", "PARCIAL"] } }, include: { fornecedor: true, itens: { include: { produto: true } } } });
  if (!compra) notFound();
  const itens = compra.itens.filter((i) => i.quantidadeRecebida < i.quantidade).map((i) => ({ id: i.id, produtoNome: i.produto.nome, pendente: i.quantidade - i.quantidadeRecebida }));
  if (itens.length === 0) notFound();
  return <section className="space-y-6"><div><h1 className="text-3xl font-bold text-slate-900">Receber pedido #{String(compra.numero).padStart(5, "0")}</h1><p className="mt-1 text-slate-500">Informe lote, validade e quantidade recebida de cada produto.</p></div><RecebimentoForm compraId={compra.id} itens={itens} /></section>;
}
