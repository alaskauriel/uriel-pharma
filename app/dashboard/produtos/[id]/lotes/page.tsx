import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Pencil, Plus } from "lucide-react";

import { auth } from "@/auth";
import { LoteDeleteButton } from "@/components/lotes/lote-delete-button";
import { prisma } from "@/lib/prisma";

type LotesPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatarData(data: Date) {
  return data.toLocaleDateString("pt-BR", {
    timeZone: "UTC",
  });
}

export default async function LotesPage({
  params,
}: LotesPageProps) {
  const { id } = await params;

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

  const produto = await prisma.produto.findFirst({
    where: {
      id,
      empresaId: usuario.empresaId,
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
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Lotes do produto
          </h1>

          <p className="mt-1 text-slate-500">
            Gerencie todos os lotes de{" "}
            <span className="font-medium text-slate-700">
              {produto.nome}
            </span>
            .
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Produto
          </p>

          <p className="mt-2 font-semibold text-slate-900">
            {produto.nome}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Categoria
          </p>

          <p className="mt-2 font-semibold text-slate-900">
            {produto.categoria.nome}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Estoque total
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {estoqueTotal}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Lotes cadastrados
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {produto.lotes.length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Lotes cadastrados
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Consulte, edite ou exclua os lotes vinculados ao
            produto.
          </p>
        </div>

        {produto.lotes.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-slate-500">
              Nenhum lote cadastrado.
            </p>

            <Link
              href={`/dashboard/produtos/${produto.id}/lotes/novo`}
              className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition hover:bg-slate-100"
            >
              <Plus className="h-4 w-4" />
              Cadastrar primeiro lote
            </Link>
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

                  <th className="px-6 py-3 text-right text-sm font-medium text-slate-600">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody>
                {produto.lotes.map((lote) => (
                  <tr
                    key={lote.id}
                    className="border-t transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {lote.numero}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatarData(lote.validade)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {lote.quantidade}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/produtos/${produto.id}/lotes/${lote.id}/editar`}
                          className="inline-flex h-8 items-center gap-2 rounded-md border px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                          Editar
                        </Link>

                        <LoteDeleteButton
                          produtoId={produto.id}
                          loteId={lote.id}
                          numeroLote={lote.numero}
                          quantidade={lote.quantidade}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <Link
          href={`/dashboard/produtos/${produto.id}`}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline"
        >
          Voltar para o produto
        </Link>
      </div>
    </section>
  );
}