import "server-only";

import { prisma } from "@/lib/prisma";

type CriarLoteRepositoryParams = {
  produtoId: string;
  numero: string;
  validade: Date;
  quantidade: number;
};

type AtualizarLoteRepositoryParams = {
  loteId: string;
  numero: string;
  validade: Date;
  quantidade: number;
};

export async function buscarProdutoDaEmpresa(
  produtoId: string,
  empresaId: string,
) {
  return prisma.produto.findFirst({
    where: {
      id: produtoId,
      empresaId,
    },
    select: {
      id: true,
      nome: true,
    },
  });
}

export async function buscarLoteDaEmpresa(
  loteId: string,
  produtoId: string,
  empresaId: string,
) {
  return prisma.lote.findFirst({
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
      validade: true,
      quantidade: true,
    },
  });
}

export async function buscarLotePorNumero(
  produtoId: string,
  numero: string,
  ignorarLoteId?: string,
) {
  return prisma.lote.findFirst({
    where: {
      produtoId,
      numero,
      ...(ignorarLoteId
        ? {
            NOT: {
              id: ignorarLoteId,
            },
          }
        : {}),
    },
    select: {
      id: true,
    },
  });
}

export async function criarLoteNoBanco({
  produtoId,
  numero,
  validade,
  quantidade,
}: CriarLoteRepositoryParams) {
  return prisma.lote.create({
    data: {
      produtoId,
      numero,
      validade,
      quantidade,
    },
  });
}

export async function atualizarLoteNoBanco({
  loteId,
  numero,
  validade,
  quantidade,
}: AtualizarLoteRepositoryParams) {
  return prisma.lote.update({
    where: {
      id: loteId,
    },
    data: {
      numero,
      validade,
      quantidade,
    },
  });
}

export async function excluirLoteNoBanco(loteId: string) {
  return prisma.lote.delete({
    where: {
      id: loteId,
    },
  });
}