import "server-only";

import { prisma } from "@/lib/prisma";
import type { ProdutoFormData } from "../../modules/produtos/schema";

type CriarProdutoParams = ProdutoFormData & {
  empresaId: string;
};

export async function criarProduto({
  nome,
  codigoBarras,
  categoria,
  precoCompra,
  precoVenda,
  estoque,
  empresaId,
}: CriarProdutoParams) {
  return prisma.produto.create({
    data: {
      nome,
      codigoBarras,
      precoCompra,
      precoVenda,
      estoque,
      empresa: {
        connect: {
          id: empresaId,
        },
      },
      categoria: {
        connectOrCreate: {
          where: {
            nome: categoria,
          },
          create: {
            nome: categoria,
          },
        },
      },
    },
  });
}