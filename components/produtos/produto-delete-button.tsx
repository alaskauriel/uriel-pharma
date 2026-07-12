"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { excluirProduto } from "@/modules/produtos/actions";

type ProdutoDeleteButtonProps = {
  produtoId: string;
  produtoNome: string;
};

export function ProdutoDeleteButton({
  produtoId,
  produtoNome,
}: ProdutoDeleteButtonProps) {
  const excluirProdutoComId = excluirProduto.bind(null, produtoId);

  function confirmarExclusao(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    const confirmado = window.confirm(
      `Tem certeza que deseja excluir "${produtoNome}"?\n\nEssa ação não poderá ser desfeita.`,
    );

    if (!confirmado) {
      event.preventDefault();
    }
  }

  return (
    <form
      action={excluirProdutoComId}
      onSubmit={confirmarExclusao}
    >
      <Button type="submit" variant="destructive">
        <Trash2 className="h-4 w-4" />
        Excluir produto
      </Button>
    </form>
  );
}