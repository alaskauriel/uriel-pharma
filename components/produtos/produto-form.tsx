"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  atualizarProduto,
  cadastrarProduto,
} from "@/modules/produtos/actions";
import type { ProdutoActionState } from "../../modules/produtos/schema";

type ProdutoInicial = {
  id: string;
  nome: string;
  codigoBarras: string | null;
  categoria: string;
  precoCompra: number;
  precoVenda: number;
  estoque: number;
};

type ProdutoFormProps = {
  produto?: ProdutoInicial;
};

const estadoInicial: ProdutoActionState = {
  sucesso: false,
  mensagem: "",
};

function ErroCampo({ mensagens }: { mensagens?: string[] }) {
  if (!mensagens?.length) {
    return null;
  }

  return (
    <p className="text-sm font-medium text-red-600">
      {mensagens[0]}
    </p>
  );
}

export function ProdutoForm({ produto }: ProdutoFormProps) {
  const editando = Boolean(produto);

  const acao = produto
    ? atualizarProduto.bind(null, produto.id)
    : cadastrarProduto;

  const [estado, formAction, pendente] = useActionState(
    acao,
    estadoInicial,
  );

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Informações do produto
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {editando
            ? "Altere os dados necessários e salve."
            : "Preencha os dados essenciais para cadastrar o item."}
        </p>
      </div>

      {estado.mensagem ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {estado.mensagem}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="nome">Nome do produto</Label>

          <Input
            id="nome"
            name="nome"
            defaultValue={produto?.nome}
            placeholder="Ex.: Dipirona 500 mg"
            required
          />

          <ErroCampo mensagens={estado.erros?.nome} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="codigoBarras">Código de barras</Label>

          <Input
            id="codigoBarras"
            name="codigoBarras"
            defaultValue={produto?.codigoBarras ?? ""}
            inputMode="numeric"
            placeholder="Ex.: 7891234567890"
          />

          <ErroCampo mensagens={estado.erros?.codigoBarras} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="categoria">Categoria</Label>

          <Input
            id="categoria"
            name="categoria"
            defaultValue={produto?.categoria}
            placeholder="Ex.: Analgésicos"
            required
          />

          <ErroCampo mensagens={estado.erros?.categoria} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="precoCompra">Preço de compra</Label>

          <Input
            id="precoCompra"
            name="precoCompra"
            type="number"
            min="0"
            step="0.01"
            defaultValue={produto?.precoCompra}
            required
          />

          <ErroCampo mensagens={estado.erros?.precoCompra} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="precoVenda">Preço de venda</Label>

          <Input
            id="precoVenda"
            name="precoVenda"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={produto?.precoVenda}
            required
          />

          <ErroCampo mensagens={estado.erros?.precoVenda} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="estoque">Estoque</Label>

          <Input
            id="estoque"
            name="estoque"
            type="number"
            min="0"
            step="1"
            defaultValue={produto?.estoque ?? 0}
            required
          />

          <ErroCampo mensagens={estado.erros?.estoque} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Link
  href="/dashboard/produtos"
  className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium transition hover:bg-slate-100"
>
  Cancelar
</Link>

        <Button type="submit" disabled={pendente}>
          {pendente
            ? "Salvando..."
            : editando
              ? "Salvar alterações"
              : "Salvar produto"}
        </Button>
      </div>
    </form>
  );
}