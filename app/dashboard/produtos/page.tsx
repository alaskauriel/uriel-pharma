import Link from "next/link";
import { redirect } from "next/navigation";
import { Boxes, Pencil, Plus, Search } from "lucide-react";

import { auth } from "@/auth";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { prisma } from "@/lib/prisma";

export default async function ProdutosPage() {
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

  const produtos = await prisma.produto.findMany({
    where: {
      empresaId: usuario.empresaId,
    },
    include: {
      categoria: true,
      lotes: {
        select: {
          quantidade: true,
        },
      },
    },
    orderBy: {
      nome: "asc",
    },
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Produtos
          </h2>

          <p className="mt-1 text-slate-500">
            Gerencie produtos, preços, lotes e estoque da drogaria.
          </p>
        </div>

        <Link
          href="/dashboard/produtos/novo"
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Novo produto
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b p-5">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <Input
              className="pl-9"
              placeholder="Pesquisar por nome ou código de barras..."
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Código de barras</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Estoque</TableHead>
              <TableHead>Preço de venda</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {produtos.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-40 text-center text-slate-500"
                >
                  Nenhum produto cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              produtos.map((produto) => {
                const estoqueTotal = produto.lotes.reduce(
                  (total, lote) => total + lote.quantidade,
                  0,
                );

                return (
                  <TableRow key={produto.id}>
                    <TableCell className="font-medium">
                      {produto.nome}
                    </TableCell>

                    <TableCell>
                      {produto.codigoBarras ?? "Não informado"}
                    </TableCell>

                    <TableCell>{produto.categoria.nome}</TableCell>

                    <TableCell>
                      <span
                        className={
                          estoqueTotal === 0
                            ? "font-semibold text-red-600"
                            : "text-slate-900"
                        }
                      >
                        {estoqueTotal}
                      </span>
                    </TableCell>

                    <TableCell>
                      {Number(produto.precoVenda).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/produtos/${produto.id}/lotes`}
                          className="inline-flex h-8 items-center gap-2 rounded-md border px-3 text-sm font-medium transition hover:bg-slate-100"
                        >
                          <Boxes className="h-4 w-4" />
                          Lotes
                        </Link>

                        <Link
                          href={`/dashboard/produtos/${produto.id}`}
                          className="inline-flex h-8 items-center gap-2 rounded-md border px-3 text-sm font-medium transition hover:bg-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                          Editar
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}