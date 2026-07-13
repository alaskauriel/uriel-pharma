import { notFound } from "next/navigation";

import { FornecedorForm } from "@/components/fornecedores/fornecedor-form";
import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";

type Props = { params: Promise<{ id: string }> };

export default async function EditarFornecedorPage({ params }: Props) {
  const { id } = await params;
  const usuario = await obterUsuarioDaSessao();
  const fornecedor = await prisma.fornecedor.findFirst({ where: { id, empresaId: usuario.empresaId } });
  if (!fornecedor) notFound();
  return <section className="space-y-6"><div><h1 className="text-3xl font-bold text-slate-900">Editar fornecedor</h1><p className="mt-1 text-slate-500">Atualize os dados de {fornecedor.nomeFantasia || fornecedor.razaoSocial}.</p></div><FornecedorForm fornecedor={fornecedor} /></section>;
}
