import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { ProdutoForm } from "@/components/produtos/produto-form";
import { ProdutoDeleteButton } from "@/components/produtos/produto-delete-button";
type EditarProdutoPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditarProdutoPage({
  params,
}: EditarProdutoPageProps) {
  const { id } = await params;

  const produto = await prisma.produto.findUnique({
    where: {
      id,
    },
    include: {
      categoria: true,
    },
  });

  if (!produto) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Editar produto
        </h1>

        <p className="mt-1 text-slate-500">
          Atualize as informações do produto selecionado.
        </p>
      </div>

      <ProdutoForm
        produto={{
          id: produto.id,
          nome: produto.nome,
          codigoBarras: produto.codigoBarras,
          categoria: produto.categoria.nome,
          precoCompra: Number(produto.precoCompra),
          precoVenda: Number(produto.precoVenda),
          estoque: produto.estoque,
        }}
      /><div className="rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
  <h2 className="text-lg font-semibold text-red-700">
    Zona de perigo
  </h2>

  <p className="mt-1 text-sm text-slate-500">
    A exclusão é permanente e não poderá ser desfeita.
  </p>

  <div className="mt-5">
    <ProdutoDeleteButton
      produtoId={produto.id}
      produtoNome={produto.nome}
    />
  </div>
</div>
    </section>
  );
}