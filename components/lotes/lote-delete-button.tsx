"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

import { excluirLote } from "@/modules/estoque/actions";

type LoteDeleteButtonProps = {
  produtoId: string;
  loteId: string;
  numeroLote: string;
  quantidade: number;
};

export function LoteDeleteButton({
  produtoId,
  loteId,
  numeroLote,
  quantidade,
}: LoteDeleteButtonProps) {
  const router = useRouter();
  const [excluindo, setExcluindo] = useState(false);

  async function handleExcluir() {
    const confirmou = window.confirm(
      `Deseja realmente excluir o lote ${numeroLote}?\n\n` +
        `A quantidade de ${quantidade} unidade(s) será removida do estoque.\n\n` +
        "Esta ação não poderá ser desfeita.",
    );

    if (!confirmou) {
      return;
    }

    setExcluindo(true);

    try {
      const resultado = await excluirLote(
        produtoId,
        loteId,
      );

      if (!resultado.sucesso) {
        window.alert(resultado.mensagem);
        return;
      }

      router.refresh();
    } catch (erro) {
      console.error("Erro ao excluir lote:", erro);

      window.alert(
        "Ocorreu um erro inesperado ao excluir o lote.",
      );
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleExcluir}
      disabled={excluindo}
      className="inline-flex h-8 items-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 className="h-4 w-4" />

      {excluindo ? "Excluindo..." : "Excluir"}
    </button>
  );
}