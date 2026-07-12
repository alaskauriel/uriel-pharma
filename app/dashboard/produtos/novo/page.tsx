import { ProdutoForm } from "@/components/produtos/produto-form";

export default function NovoProdutoPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Novo Produto</h1>
        <p className="text-slate-500">
          Cadastre um novo medicamento ou produto.
        </p>
      </div>

      <ProdutoForm />
    </section>
  );
}