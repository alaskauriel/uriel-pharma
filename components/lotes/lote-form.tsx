"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { cadastrarLote } from "@/modules/estoque/actions";
import type { LoteActionState } from "@/modules/estoque/schema";

type LoteFormProps = {
  produtoId: string;
};

const estadoInicial: LoteActionState = {
  sucesso: false,
  mensagem: "",
};

function ErroCampo({
  mensagens,
}: {
  mensagens?: string[];
}) {
  if (!mensagens?.length) {
    return null;
  }

  return (
    <p className="text-sm font-medium text-red-600">
      {mensagens[0]}
    </p>
  );
}

export function LoteForm({
  produtoId,
}: LoteFormProps) {
  const cadastrarLoteComProduto = cadastrarLote.bind(
    null,
    produtoId,
  );

  const [estado, formAction, pendente] = useActionState(
    cadastrarLoteComProduto,
    estadoInicial,
  );

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Dados do lote
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Informe os dados da entrada de estoque.
        </p>
      </div>

      {estado.mensagem ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {estado.mensagem}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="numero">
            Número do lote
          </Label>

          <Input
            id="numero"
            name="numero"
            placeholder="Ex.: LOTE-2026-001"
            autoComplete="off"
            autoFocus
            required
          />

          <ErroCampo mensagens={estado.erros?.numero} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="validade">
            Data de validade
          </Label>

          <Input
            id="validade"
            name="validade"
            type="date"
            required
          />

          <ErroCampo
            mensagens={estado.erros?.validade}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="quantidade">
            Quantidade
          </Label>

          <Input
            id="quantidade"
            name="quantidade"
            type="number"
            min="1"
            step="1"
            placeholder="Ex.: 50"
            required
          />

          <ErroCampo
            mensagens={estado.erros?.quantidade}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
        <Link
          href={`/dashboard/produtos/${produtoId}/lotes`}
          className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium transition hover:bg-slate-100"
        >
          Cancelar
        </Link>

        <Button type="submit" disabled={pendente}>
          {pendente ? "Salvando..." : "Salvar lote"}
        </Button>
      </div>
    </form>
  );
}