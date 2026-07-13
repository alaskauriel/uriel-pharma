"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";
import { fornecedorSchema, type FornecedorActionState } from "./schema";

function dadosDoFormulario(formData: FormData) {
  return {
    razaoSocial: formData.get("razaoSocial"),
    nomeFantasia: formData.get("nomeFantasia"),
    cnpj: formData.get("cnpj"),
    telefone: formData.get("telefone"),
    email: formData.get("email"),
    contato: formData.get("contato"),
    observacoes: formData.get("observacoes"),
  };
}

export async function salvarFornecedor(
  fornecedorId: string | null,
  _estado: FornecedorActionState,
  formData: FormData,
): Promise<FornecedorActionState> {
  const usuario = await obterUsuarioDaSessao();
  const validacao = fornecedorSchema.safeParse(dadosDoFormulario(formData));

  if (!validacao.success) {
    return {
      sucesso: false,
      mensagem: "Revise os campos destacados.",
      erros: validacao.error.flatten().fieldErrors,
    };
  }

  const dados = validacao.data;

  try {
    const duplicado = await prisma.fornecedor.findFirst({
      where: {
        empresaId: usuario.empresaId,
        cnpj: dados.cnpj,
        ...(fornecedorId ? { NOT: { id: fornecedorId } } : {}),
      },
      select: { id: true },
    });

    if (duplicado) {
      return { sucesso: false, mensagem: "Já existe um fornecedor com este CPF/CNPJ." };
    }

    if (fornecedorId) {
      const existente = await prisma.fornecedor.findFirst({
        where: { id: fornecedorId, empresaId: usuario.empresaId },
        select: { id: true },
      });
      if (!existente) return { sucesso: false, mensagem: "Fornecedor não encontrado." };

      await prisma.fornecedor.update({ where: { id: fornecedorId }, data: dados });
    } else {
      await prisma.fornecedor.create({ data: { ...dados, empresaId: usuario.empresaId } });
    }
  } catch (erro) {
    console.error(erro);
    return { sucesso: false, mensagem: "Não foi possível salvar o fornecedor." };
  }

  revalidatePath("/dashboard/fornecedores");
  revalidatePath("/dashboard/compras/novo");
  redirect("/dashboard/fornecedores");
}

export async function alternarFornecedor(fornecedorId: string) {
  const usuario = await obterUsuarioDaSessao();
  const fornecedor = await prisma.fornecedor.findFirst({
    where: { id: fornecedorId, empresaId: usuario.empresaId },
    select: { id: true, ativo: true },
  });
  if (!fornecedor) return;
  await prisma.fornecedor.update({ where: { id: fornecedor.id }, data: { ativo: !fornecedor.ativo } });
  revalidatePath("/dashboard/fornecedores");
}
