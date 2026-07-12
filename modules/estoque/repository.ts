import { prisma } from "@/lib/prisma";

type CriarLoteRepositoryParams = {
  produtoId: string;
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

export async function buscarLotePorNumero(
  produtoId: string,
  numero: string,
) {
  return prisma.lote.findFirst({
    where: {
      produtoId,
      numero,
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