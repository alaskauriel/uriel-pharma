import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { LoteForm } from "@/components/lotes/lote-form";

type NovoLotePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function NovoLotePage({
  params,
}: NovoLotePageProps) {
  const { id } = await params;

  const produto = await prisma.produto.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      nome: true,
    },
  });

  if (!produto) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Novo lote
        </h1>

        <p className="mt-1 text-slate-500">
          Registre uma entrada de estoque para{" "}
          <span className="font-medium text-slate-700">
            {produto.nome}
          </span>
          .
        </p>
      </div>

      <LoteForm produtoId={produto.id} />
    </section>
  );
}