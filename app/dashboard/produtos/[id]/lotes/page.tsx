import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";

import { prisma } from "@/lib/prisma";

type LotesPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function LotesPage({
  params,
}: LotesPageProps) {
  const { id } = await params;

  const produto = await prisma.produto.findUnique({
    where: {
      id,
    },
    include: {
      categoria: true,
      lotes: {
        orderBy: {
          validade: "asc",
        },
      },
    },
  });

  if (!produto) {
    notFound();
  }

  const estoqueTotal = produto.lotes.reduce(
    (total, lote) => total + lote.quantidade,
    0,
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Lotes do produto
          </h1>

          <p className="mt-1 text-slate-500">
            Gerencie todos os lotes de {produto.nome}.
          </p>
        </div>

        <Link
          href={`/dashboard/produtos/${produto.id}/lotes/novo`}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Novo lote
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Produto</p>
          <p className="mt-1 font-semibold text-slate-900">
            {produto.nome}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Categoria</p>
          <p className="mt-1 font-semibold text-slate-900">
            {produto.categoria.nome}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Estoque total</p>
          <p className="mt-1 font-semibold text-slate-900">
            {estoqueTotal}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b px-6 py-4">
          <h2 className="text-xl font-semibold text-slate-900">
            Lotes cadastrados
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {produto.lotes.length} lote(s) encontrado(s).
          </p>
        </div>

        {produto.lotes.length === 0 ? (
          <div className="px-6 py-10 text-center text-slate-500">
            Nenhum lote cadastrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-600">
                    Lote
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-600">
                    Validade
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-600">
                    Quantidade
                  </th>
                </tr>
              </thead>

              <tbody>
                {produto.lotes.map((lote) => (
                  <tr key={lote.id} className="border-t">
                    <td className="px-6 py-4">
                      {lote.numero}
                    </td>

                    <td className="px-6 py-4">
                      {lote.validade.toLocaleDateString("pt-BR")}
                    </td>

                    <td className="px-6 py-4">
                      {lote.quantidade}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}