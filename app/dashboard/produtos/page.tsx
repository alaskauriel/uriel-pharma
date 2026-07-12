import Link from "next/link";
import { Pencil, Plus, Search } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function ProdutosPage() {
  const produtos = await prisma.produto.findMany({
    include: {
      categoria: true,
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
            Gerencie os produtos cadastrados na drogaria.
          </p>
        </div>

        <Button
  nativeButton={false}
  render={
    <Link href="/dashboard/produtos/novo">
      <Plus className="h-4 w-4" />
      Novo produto
    </Link>
  }
/>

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
              produtos.map((produto) => (
                <TableRow key={produto.id}>
                  <TableCell className="font-medium">
                    {produto.nome}
                  </TableCell>

                  <TableCell>
                    {produto.codigoBarras ?? "Não informado"}
                  </TableCell>

                  <TableCell>{produto.categoria.nome}</TableCell>

                  <TableCell>{produto.estoque}</TableCell>

                  <TableCell>
                    {Number(produto.precoVenda).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </TableCell>
                  <TableCell className="text-right">
  <Link
    href={`/dashboard/produtos/${produto.id}`}
    className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-slate-100"
  >
    <Pencil className="h-4 w-4" />
    Editar
  </Link>
</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}