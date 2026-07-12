import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { LoteEditForm } from "@/components/lotes/lote-edit-form";
import { prisma } from "@/lib/prisma";

type EditarLotePageProps = {
  params: Promise<{
    id: string;
    loteId: string;
  }>;
};

export default async function EditarLotePage({
  params,
}: EditarLotePageProps) {
  const { id, loteId } = await params;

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
    },
  });

  if (!usuario) {
    redirect("/login");
  }

  const lote = await prisma.lote.findFirst({
    where: {
      id: loteId,
      produtoId: id,
      produto: {
        empresaId: usuario.empresaId,
      },
    },
    select: {
      id: true,
      numero: true,
      validade: true,
      quantidade: true,
      produto: {
        select: {
          id: true,
          nome: true,
        },
      },
    },
  });

  if (!lote) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Editar lote
        </h1>

        <p className="mt-1 text-slate-500">
          Atualize o lote{" "}
          <span className="font-medium text-slate-700">
            {lote.numero}
          </span>{" "}
          do produto{" "}
          <span className="font-medium text-slate-700">
            {lote.produto.nome}
          </span>
          .
        </p>
      </div>

      <LoteEditForm
        produtoId={lote.produto.id}
        lote={{
          id: lote.id,
          numero: lote.numero,
          validade: lote.validade
            .toISOString()
            .slice(0, 10),
          quantidade: lote.quantidade,
        }}
      />
    </section>
  );
}