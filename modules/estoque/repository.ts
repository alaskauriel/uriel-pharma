import "server-only";

import { prisma } from "@/lib/prisma";

type CriarLoteParams = {
  produtoId: string;
  empresaId: string;
  usuarioId: string;
  numero: string;
  validade: Date;
  quantidade: number;
};

type AtualizarLoteParams = {
  produtoId: string;
  loteId: string;
  empresaId: string;
  usuarioId: string;
  numero: string;
  validade: Date;
  quantidade: number;
};

type ExcluirLoteParams = {
  produtoId: string;
  loteId: string;
  empresaId: string;
  usuarioId: string;
};

export async function criarLoteComMovimentacao({
  produtoId,
  empresaId,
  usuarioId,
  numero,
  validade,
  quantidade,
}: CriarLoteParams) {
  return prisma.$transaction(async (transaction) => {
    const produto = await transaction.produto.findFirst({
      where: {
        id: produtoId,
        empresaId,
      },
      select: {
        id: true,
      },
    });

    if (!produto) {
      throw new Error(
        "Produto não encontrado ou não pertence à sua empresa.",
      );
    }

    const loteExistente = await transaction.lote.findFirst({
      where: {
        produtoId,
        numero,
      },
      select: {
        id: true,
      },
    });

    if (loteExistente) {
      throw new Error(
        "Já existe um lote com esse número para este produto.",
      );
    }

    const lote = await transaction.lote.create({
      data: {
        produtoId,
        numero,
        validade,
        quantidade,
      },
    });

    await transaction.movimentacaoEstoque.create({
      data: {
        tipo: "ENTRADA",
        origem: "CADASTRO_LOTE",
        quantidade,
        saldoAnterior: 0,
        saldoPosterior: quantidade,
        observacao: `Cadastro do lote ${numero}.`,
        empresaId,
        produtoId,
        loteId: lote.id,
        usuarioId,
      },
    });

    return lote;
  });
}

export async function atualizarLoteComMovimentacao({
  produtoId,
  loteId,
  empresaId,
  usuarioId,
  numero,
  validade,
  quantidade,
}: AtualizarLoteParams) {
  return prisma.$transaction(async (transaction) => {
    const loteAtual = await transaction.lote.findFirst({
      where: {
        id: loteId,
        produtoId,
        produto: {
          empresaId,
        },
      },
      select: {
        id: true,
        numero: true,
        quantidade: true,
      },
    });

    if (!loteAtual) {
      throw new Error(
        "Lote não encontrado ou não pertence à sua empresa.",
      );
    }

    const loteComMesmoNumero =
      await transaction.lote.findFirst({
        where: {
          produtoId,
          numero,
          NOT: {
            id: loteId,
          },
        },
        select: {
          id: true,
        },
      });

    if (loteComMesmoNumero) {
      throw new Error(
        "Já existe outro lote com esse número para este produto.",
      );
    }

    const saldoAnterior = loteAtual.quantidade;
    const saldoPosterior = quantidade;
    const diferenca = saldoPosterior - saldoAnterior;

    const loteAtualizado = await transaction.lote.update({
      where: {
        id: loteId,
      },
      data: {
        numero,
        validade,
        quantidade,
      },
    });

    if (diferenca !== 0) {
      await transaction.movimentacaoEstoque.create({
        data: {
          tipo:
            diferenca > 0
              ? "AJUSTE_POSITIVO"
              : "AJUSTE_NEGATIVO",
          origem: "EDICAO_LOTE",
          quantidade: Math.abs(diferenca),
          saldoAnterior,
          saldoPosterior,
          observacao:
            diferenca > 0
              ? `Aumento manual do saldo do lote ${numero}.`
              : `Redução manual do saldo do lote ${numero}.`,
          empresaId,
          produtoId,
          loteId,
          usuarioId,
        },
      });
    }

    return loteAtualizado;
  });
}

export async function excluirLoteComMovimentacao({
  produtoId,
  loteId,
  empresaId,
  usuarioId,
}: ExcluirLoteParams) {
  return prisma.$transaction(async (transaction) => {
    const lote = await transaction.lote.findFirst({
      where: {
        id: loteId,
        produtoId,
        produto: {
          empresaId,
        },
      },
      select: {
        id: true,
        numero: true,
        quantidade: true,
      },
    });

    if (!lote) {
      throw new Error(
        "Lote não encontrado ou não pertence à sua empresa.",
      );
    }

    if (lote.quantidade > 0) {
      await transaction.movimentacaoEstoque.create({
        data: {
          tipo: "SAIDA",
          origem: "EXCLUSAO_LOTE",
          quantidade: lote.quantidade,
          saldoAnterior: lote.quantidade,
          saldoPosterior: 0,
          observacao: `Exclusão do lote ${lote.numero}.`,
          empresaId,
          produtoId,
          loteId,
          usuarioId,
        },
      });
    }

    await transaction.lote.delete({
      where: {
        id: loteId,
      },
    });

    return lote;
  });
}