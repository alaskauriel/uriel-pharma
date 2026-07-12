import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Boxes,
  Clock3,
  Package,
  PackageX,
  TriangleAlert,
} from "lucide-react";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function formatarData(data: Date) {
  return data.toLocaleDateString("pt-BR", {
    timeZone: "UTC",
  });
}

export default async function DashboardPage() {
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

  const hoje = new Date();

  hoje.setUTCHours(0, 0, 0, 0);

  const limiteVencimento = new Date(hoje);

  limiteVencimento.setUTCDate(
    limiteVencimento.getUTCDate() + 30,
  );

  const [produtos, lotesVencidos, lotesProximosDoVencimento] =
    await Promise.all([
      prisma.produto.findMany({
        where: {
          empresaId: usuario.empresaId,
        },
        select: {
          id: true,
          nome: true,
          lotes: {
            select: {
              quantidade: true,
            },
          },
        },
        orderBy: {
          nome: "asc",
        },
      }),

      prisma.lote.findMany({
        where: {
          quantidade: {
            gt: 0,
          },
          validade: {
            lt: hoje,
          },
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
        orderBy: {
          validade: "asc",
        },
      }),

      prisma.lote.findMany({
        where: {
          quantidade: {
            gt: 0,
          },
          validade: {
            gte: hoje,
            lte: limiteVencimento,
          },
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
        orderBy: {
          validade: "asc",
        },
      }),
    ]);

  const estoqueTotal = produtos.reduce((total, produto) => {
    const estoqueDoProduto = produto.lotes.reduce(
      (subtotal, lote) => subtotal + lote.quantidade,
      0,
    );

    return total + estoqueDoProduto;
  }, 0);

  const produtosSemEstoque = produtos.filter((produto) => {
    const estoqueDoProduto = produto.lotes.reduce(
      (total, lote) => total + lote.quantidade,
      0,
    );

    return estoqueDoProduto === 0;
  });

  const indicadores = [
    {
      titulo: "Produtos cadastrados",
      valor: produtos.length,
      descricao: "Produtos ativos no catálogo",
      icone: Package,
    },
    {
      titulo: "Estoque total",
      valor: estoqueTotal,
      descricao: "Unidades disponíveis nos lotes",
      icone: Boxes,
    },
    {
      titulo: "Produtos sem estoque",
      valor: produtosSemEstoque.length,
      descricao: "Produtos que precisam de reposição",
      icone: PackageX,
    },
    {
      titulo: "Lotes vencidos",
      valor: lotesVencidos.length,
      descricao: "Lotes com saldo que já venceram",
      icone: TriangleAlert,
    },
  ];

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Visão geral
        </h1>

        <p className="mt-1 text-slate-500">
          Acompanhe o estoque e os vencimentos da drogaria.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicadores.map((indicador) => {
          const Icone = indicador.icone;

          return (
            <div
              key={indicador.titulo}
              className="rounded-2xl border bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {indicador.titulo}
                  </p>

                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {indicador.valor}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-100 p-3">
                  <Icone className="h-5 w-5 text-slate-700" />
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-500">
                {indicador.descricao}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b px-6 py-5">
            <div>
              <div className="flex items-center gap-2">
                <TriangleAlert className="h-5 w-5 text-red-600" />

                <h2 className="text-lg font-semibold text-slate-900">
                  Lotes vencidos
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Lotes vencidos que ainda possuem saldo.
              </p>
            </div>

            <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-700">
              {lotesVencidos.length}
            </span>
          </div>

          {lotesVencidos.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              Nenhum lote vencido com estoque.
            </div>
          ) : (
            <div className="divide-y">
              {lotesVencidos.slice(0, 5).map((lote) => (
                <Link
                  key={lote.id}
                  href={`/dashboard/produtos/${lote.produto.id}/lotes`}
                  className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">
                      {lote.produto.nome}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Lote {lote.numero} · {lote.quantidade} unidade(s)
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-red-600">
                      {formatarData(lote.validade)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Vencido
                    </p>
                  </div>
                </Link>
              ))}

              {lotesVencidos.length > 5 ? (
                <div className="px-6 py-4 text-center text-sm text-slate-500">
                  Mais {lotesVencidos.length - 5} lote(s) vencido(s).
                </div>
              ) : null}
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b px-6 py-5">
            <div>
              <div className="flex items-center gap-2">
                <Clock3 className="h-5 w-5 text-amber-600" />

                <h2 className="text-lg font-semibold text-slate-900">
                  Próximos do vencimento
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Lotes que vencem nos próximos 30 dias.
              </p>
            </div>

            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
              {lotesProximosDoVencimento.length}
            </span>
          </div>

          {lotesProximosDoVencimento.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              Nenhum lote próximo do vencimento.
            </div>
          ) : (
            <div className="divide-y">
              {lotesProximosDoVencimento
                .slice(0, 5)
                .map((lote) => (
                  <Link
                    key={lote.id}
                    href={`/dashboard/produtos/${lote.produto.id}/lotes`}
                    className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {lote.produto.nome}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Lote {lote.numero} · {lote.quantidade} unidade(s)
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-amber-600">
                        {formatarData(lote.validade)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Próximo do vencimento
                      </p>
                    </div>
                  </Link>
                ))}

              {lotesProximosDoVencimento.length > 5 ? (
                <div className="px-6 py-4 text-center text-sm text-slate-500">
                  Mais{" "}
                  {lotesProximosDoVencimento.length - 5} lote(s).
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Produtos sem estoque
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Produtos cuja soma das quantidades dos lotes é igual a zero.
            </p>
          </div>

          <Link
            href="/dashboard/produtos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:underline"
          >
            Ver produtos
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {produtosSemEstoque.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed px-6 py-8 text-center text-sm text-slate-500">
            Todos os produtos possuem estoque disponível.
          </div>
        ) : (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {produtosSemEstoque.slice(0, 6).map((produto) => (
              <Link
                key={produto.id}
                href={`/dashboard/produtos/${produto.id}/lotes`}
                className="flex items-center justify-between rounded-xl border p-4 transition hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">
                    {produto.nome}
                  </p>

                  <p className="mt-1 text-sm font-medium text-red-600">
                    Estoque zerado
                  </p>
                </div>

                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            ))}
          </div>
        )}

        {produtosSemEstoque.length > 6 ? (
          <p className="mt-4 text-sm text-slate-500">
            Mais {produtosSemEstoque.length - 6} produto(s) sem
            estoque.
          </p>
        ) : null}
      </div>
    </section>
  );
}