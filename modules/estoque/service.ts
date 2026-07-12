import "server-only";

import type { LoteFormData } from "./schema";

import {
  atualizarLoteNoBanco,
  buscarLoteDaEmpresa,
  buscarLotePorNumero,
  buscarProdutoDaEmpresa,
  criarLoteNoBanco,
  excluirLoteNoBanco,
} from "./repository";

type CadastrarLoteParams = {
  produtoId: string;
  empresaId: string;
  dados: LoteFormData;
};

type AtualizarLoteParams = {
  produtoId: string;
  loteId: string;
  empresaId: string;
  dados: LoteFormData;
};

type ExcluirLoteParams = {
  produtoId: string;
  loteId: string;
  empresaId: string;
};

export async function cadastrarLoteNoProduto({
  produtoId,
  empresaId,
  dados,
}: CadastrarLoteParams) {
  const produto = await buscarProdutoDaEmpresa(
    produtoId,
    empresaId,
  );

  if (!produto) {
    throw new Error(
      "Produto não encontrado ou não pertence à sua empresa.",
    );
  }

  const loteExistente = await buscarLotePorNumero(
    produtoId,
    dados.numero,
  );

  if (loteExistente) {
    throw new Error(
      "Já existe um lote com esse número para este produto.",
    );
  }

  const validade = new Date(
    `${dados.validade}T12:00:00.000Z`,
  );

  return criarLoteNoBanco({
    produtoId,
    numero: dados.numero,
    validade,
    quantidade: dados.quantidade,
  });
}

export async function atualizarLoteDoProduto({
  produtoId,
  loteId,
  empresaId,
  dados,
}: AtualizarLoteParams) {
  const lote = await buscarLoteDaEmpresa(
    loteId,
    produtoId,
    empresaId,
  );

  if (!lote) {
    throw new Error(
      "Lote não encontrado ou não pertence à sua empresa.",
    );
  }

  const loteComMesmoNumero = await buscarLotePorNumero(
    produtoId,
    dados.numero,
    loteId,
  );

  if (loteComMesmoNumero) {
    throw new Error(
      "Já existe outro lote com esse número para este produto.",
    );
  }

  const validade = new Date(
    `${dados.validade}T12:00:00.000Z`,
  );

  return atualizarLoteNoBanco({
    loteId,
    numero: dados.numero,
    validade,
    quantidade: dados.quantidade,
  });
}

export async function excluirLoteDoProduto({
  produtoId,
  loteId,
  empresaId,
}: ExcluirLoteParams) {
  const lote = await buscarLoteDaEmpresa(
    loteId,
    produtoId,
    empresaId,
  );

  if (!lote) {
    throw new Error(
      "Lote não encontrado ou não pertence à sua empresa.",
    );
  }

  await excluirLoteNoBanco(loteId);

  return lote;
}