"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";
import { compraSchema, recebimentoSchema, type CompraActionState } from "./schema";

const inicialErro = (mensagem: string): CompraActionState => ({ sucesso: false, mensagem });

export async function criarCompra(_estado: CompraActionState, formData: FormData): Promise<CompraActionState> {
  const usuario = await obterUsuarioDaSessao();
  let itens: unknown = [];
  try { itens = JSON.parse(String(formData.get("itens") || "[]")); } catch { return inicialErro("Os itens do pedido são inválidos."); }

  const validacao = compraSchema.safeParse({
    fornecedorId: formData.get("fornecedorId"),
    dataPrevista: formData.get("dataPrevista"),
    observacoes: formData.get("observacoes"),
    itens,
  });
  if (!validacao.success) return inicialErro(validacao.error.issues[0]?.message || "Revise o pedido.");

  const { fornecedorId, dataPrevista, observacoes } = validacao.data;
  const produtosUnicos = new Set(validacao.data.itens.map((i) => i.produtoId));
  if (produtosUnicos.size !== validacao.data.itens.length) return inicialErro("Não repita o mesmo produto no pedido.");

  const fornecedor = await prisma.fornecedor.findFirst({ where: { id: fornecedorId, empresaId: usuario.empresaId, ativo: true }, select: { id: true } });
  if (!fornecedor) return inicialErro("Fornecedor inválido.");

  const produtos = await prisma.produto.count({ where: { id: { in: [...produtosUnicos] }, empresaId: usuario.empresaId } });
  if (produtos !== produtosUnicos.size) return inicialErro("Um ou mais produtos são inválidos.");

  const compra = await prisma.compra.create({
    data: {
      empresaId: usuario.empresaId,
      fornecedorId,
      usuarioId: usuario.id,
      observacoes: observacoes || null,
      dataPrevista: dataPrevista ? new Date(`${dataPrevista}T12:00:00.000Z`) : null,
      itens: { create: validacao.data.itens.map((item) => ({ produtoId: item.produtoId, quantidade: item.quantidade, precoUnitario: item.precoUnitario })) },
    },
  });

  revalidatePath("/dashboard/compras");
  redirect(`/dashboard/compras/${compra.id}`);
}

export async function cancelarCompra(compraId: string) {
  const usuario = await obterUsuarioDaSessao();
  const compra = await prisma.compra.findFirst({ where: { id: compraId, empresaId: usuario.empresaId }, select: { status: true } });
  if (!compra || compra.status === "RECEBIDA") return;
  await prisma.compra.update({ where: { id: compraId }, data: { status: "CANCELADA" } });
  revalidatePath("/dashboard/compras");
  revalidatePath(`/dashboard/compras/${compraId}`);
}

export async function receberCompra(compraId: string, _estado: CompraActionState, formData: FormData): Promise<CompraActionState> {
  const usuario = await obterUsuarioDaSessao();
  let itens: unknown = [];
  try { itens = JSON.parse(String(formData.get("itens") || "[]")); } catch { return inicialErro("Dados de recebimento inválidos."); }
  const validacao = recebimentoSchema.safeParse({ itens });
  if (!validacao.success) return inicialErro("Preencha lote, validade e quantidade dos itens recebidos.");

  try {
    await prisma.$transaction(async (tx) => {
      const compra = await tx.compra.findFirst({
        where: { id: compraId, empresaId: usuario.empresaId, status: { in: ["ABERTA", "PARCIAL"] } },
        include: { itens: true },
      });
      if (!compra) throw new Error("Compra não encontrada ou indisponível para recebimento.");

      const recebimento = await tx.recebimentoCompra.create({ data: { compraId, usuarioId: usuario.id } });

      for (const itemRecebido of validacao.data.itens) {
        const item = compra.itens.find((i) => i.id === itemRecebido.compraItemId);
        if (!item) throw new Error("Item de compra inválido.");
        const pendente = item.quantidade - item.quantidadeRecebida;
        if (itemRecebido.quantidade > pendente) throw new Error("A quantidade recebida é maior que a quantidade pendente.");

        const loteExistente = await tx.lote.findFirst({ where: { produtoId: item.produtoId, numero: itemRecebido.numeroLote } });
        let lote;
        let saldoAnterior = 0;
        if (loteExistente) {
          saldoAnterior = loteExistente.quantidade;
          lote = await tx.lote.update({ where: { id: loteExistente.id }, data: { quantidade: { increment: itemRecebido.quantidade }, validade: new Date(`${itemRecebido.validade}T12:00:00.000Z`) } });
        } else {
          lote = await tx.lote.create({ data: { produtoId: item.produtoId, numero: itemRecebido.numeroLote, validade: new Date(`${itemRecebido.validade}T12:00:00.000Z`), quantidade: itemRecebido.quantidade } });
        }

        await tx.compraItem.update({ where: { id: item.id }, data: { quantidadeRecebida: { increment: itemRecebido.quantidade } } });
        await tx.recebimentoCompraItem.create({ data: { recebimentoId: recebimento.id, compraItemId: item.id, loteId: lote.id, quantidade: itemRecebido.quantidade } });
        await tx.movimentacaoEstoque.create({ data: { tipo: "ENTRADA", origem: "COMPRA", quantidade: itemRecebido.quantidade, saldoAnterior, saldoPosterior: saldoAnterior + itemRecebido.quantidade, observacao: `Recebimento da compra #${compra.numero}.`, empresaId: usuario.empresaId, produtoId: item.produtoId, loteId: lote.id, usuarioId: usuario.id } });
      }

      const itensAtualizados = await tx.compraItem.findMany({ where: { compraId }, select: { quantidade: true, quantidadeRecebida: true } });
      const completa = itensAtualizados.every((i) => i.quantidadeRecebida >= i.quantidade);
      await tx.compra.update({ where: { id: compraId }, data: { status: completa ? "RECEBIDA" : "PARCIAL" } });
    });
  } catch (erro) {
    console.error(erro);
    return inicialErro(erro instanceof Error ? erro.message : "Não foi possível receber a compra.");
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/produtos");
  revalidatePath("/dashboard/compras");
  revalidatePath(`/dashboard/compras/${compraId}`);
  redirect(`/dashboard/compras/${compraId}`);
}
