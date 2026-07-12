"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import {
  loteSchema,
  type LoteActionState,
} from "./schema";
import { cadastrarLoteNoProduto } from "./service";

export async function cadastrarLote(
  produtoId: string,
  _estadoAnterior: LoteActionState,
  formData: FormData,
): Promise<LoteActionState> {
  const sessao = await auth();

  if (!sessao?.user?.email) {
    return {
      sucesso: false,
      mensagem: "Sua sessão expirou. Entre novamente.",
    };
  }

  const validacao = loteSchema.safeParse({
    numero: formData.get("numero"),
    validade: formData.get("validade"),
    quantidade: formData.get("quantidade"),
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
      mensagem:
        "Usuário sem permissão para cadastrar lotes.",
    };
  }

  try {
    await cadastrarLoteNoProduto({
      produtoId,
      empresaId: usuario.empresaId,
      dados: validacao.data,
    });
  } catch (erro) {
    console.error("Erro ao cadastrar lote:", erro);

    return {
      sucesso: false,
      mensagem:
        erro instanceof Error
          ? erro.message
          : "Não foi possível cadastrar o lote.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/produtos");
  revalidatePath(
    `/dashboard/produtos/${produtoId}/lotes`,
  );

  redirect(`/dashboard/produtos/${produtoId}/lotes`);
}