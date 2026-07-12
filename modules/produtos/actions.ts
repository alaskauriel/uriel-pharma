"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import {
  produtoSchema,
  type ProdutoActionState,
} from "../../modules/produtos/schema";
import { criarProduto } from "./produto-service";

export async function cadastrarProduto(
  _estadoAnterior: ProdutoActionState,
  formData: FormData,
): Promise<ProdutoActionState> {
  const sessao = await auth();

  if (!sessao?.user?.email) {
    return {
      sucesso: false,
      mensagem: "Sua sessão expirou. Entre novamente.",
    };
  }

  const validacao = produtoSchema.safeParse({
    nome: formData.get("nome"),
    codigoBarras: formData.get("codigoBarras"),
    categoria: formData.get("categoria"),
    precoCompra: formData.get("precoCompra"),
    precoVenda: formData.get("precoVenda"),
    estoque: formData.get("estoque"),
  });

  if (!validacao.success) {
    return {
      sucesso: false,
      mensagem: "Revise os campos destacados.",
      erros: validacao.error.flatten().fieldErrors,
    };
  }

  const usuario = await prisma.usuario.findUnique({
    where: {
      email: sessao.user.email,
    },
    select: {
      empresaId: true,
      ativo: true,
      deletedAt: true,
    },
  });

  if (!usuario || !usuario.ativo || usuario.deletedAt) {
    return {
      sucesso: false,
      mensagem: "Usuário sem permissão para cadastrar produtos.",
    };
  }

  if (validacao.data.codigoBarras) {
    const produtoExistente = await prisma.produto.findUnique({
      where: {
        codigoBarras: validacao.data.codigoBarras,
      },
      select: {
        id: true,
      },
    });

    if (produtoExistente) {
      return {
        sucesso: false,
        mensagem: "Já existe um produto com esse código de barras.",
        erros: {
          codigoBarras: ["Código de barras já cadastrado."],
        },
      };
    }
  }

  await criarProduto({
    ...validacao.data,
    empresaId: usuario.empresaId,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/produtos");

  redirect("/dashboard/produtos");
}export async function atualizarProduto(
  produtoId: string,
  _estadoAnterior: ProdutoActionState,
  formData: FormData,
): Promise<ProdutoActionState> {
  const sessao = await auth();

  if (!sessao?.user?.email) {
    return {
      sucesso: false,
      mensagem: "Sua sessão expirou. Entre novamente.",
    };
  }

  const validacao = produtoSchema.safeParse({
    nome: formData.get("nome"),
    codigoBarras: formData.get("codigoBarras"),
    categoria: formData.get("categoria"),
    precoCompra: formData.get("precoCompra"),
    precoVenda: formData.get("precoVenda"),
    estoque: formData.get("estoque"),
  });

  if (!validacao.success) {
    return {
      sucesso: false,
      mensagem: "Revise os campos destacados.",
      erros: validacao.error.flatten().fieldErrors,
    };
  }

  const usuario = await prisma.usuario.findUnique({
    where: {
      email: sessao.user.email,
    },
    select: {
      empresaId: true,
      ativo: true,
      deletedAt: true,
    },
  });

  if (!usuario || !usuario.ativo || usuario.deletedAt) {
    return {
      sucesso: false,
      mensagem: "Usuário sem permissão para editar produtos.",
    };
  }

  const produtoAtual = await prisma.produto.findFirst({
    where: {
      id: produtoId,
      empresaId: usuario.empresaId,
    },
    select: {
      id: true,
    },
  });

  if (!produtoAtual) {
    return {
      sucesso: false,
      mensagem: "Produto não encontrado.",
    };
  }

  if (validacao.data.codigoBarras) {
    const codigoEmUso = await prisma.produto.findFirst({
      where: {
        codigoBarras: validacao.data.codigoBarras,
        id: {
          not: produtoId,
        },
      },
      select: {
        id: true,
      },
    });

    if (codigoEmUso) {
      return {
        sucesso: false,
        mensagem: "Já existe outro produto com esse código de barras.",
        erros: {
          codigoBarras: ["Código de barras já cadastrado."],
        },
      };
    }
  }

  await prisma.produto.update({
    where: {
      id: produtoId,
    },
    data: {
      nome: validacao.data.nome,
      codigoBarras: validacao.data.codigoBarras ?? null,
      precoCompra: validacao.data.precoCompra,
      precoVenda: validacao.data.precoVenda,
      estoque: validacao.data.estoque,
      categoria: {
        connectOrCreate: {
          where: {
            nome: validacao.data.categoria,
          },
          create: {
            nome: validacao.data.categoria,
          },
        },
      },
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/produtos");
  revalidatePath(`/dashboard/produtos/${produtoId}`);

  redirect("/dashboard/produtos");
}export async function excluirProduto(produtoId: string): Promise<void> {
  const sessao = await auth();

  if (!sessao?.user?.email) {
    redirect("/login");
  }

  const usuario = await prisma.usuario.findUnique({
    where: {
      email: sessao.user.email,
    },
    select: {
      empresaId: true,
      ativo: true,
      deletedAt: true,
    },
  });

  if (!usuario || !usuario.ativo || usuario.deletedAt) {
    throw new Error("Usuário sem permissão para excluir produtos.");
  }

  const produto = await prisma.produto.findFirst({
    where: {
      id: produtoId,
      empresaId: usuario.empresaId,
    },
    select: {
      id: true,
      _count: {
        select: {
          lotes: true,
        },
      },
    },
  });

  if (!produto) {
    throw new Error("Produto não encontrado.");
  }

  if (produto._count.lotes > 0) {
    throw new Error(
      "Este produto possui lotes cadastrados e não pode ser excluído.",
    );
  }

  await prisma.produto.delete({
    where: {
      id: produtoId,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/produtos");

  redirect("/dashboard/produtos");
}