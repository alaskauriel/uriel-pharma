import "server-only";

import type { LoteFormData } from "./schema";

import {
  atualizarLoteComMovimentacao,
  criarLoteComMovimentacao,
  excluirLoteComMovimentacao,
} from "./repository";

type CadastrarLoteParams = {
  produtoId: string;
  empresaId: string;
  usuarioId: string;
  dados: LoteFormData;
};

type AtualizarLoteParams = {
  produtoId: string;
  loteId: string;
  empresaId: string;
  usuarioId: string;
  dados: LoteFormData;
};

type ExcluirLoteParams = {
  produtoId: string;
  loteId: string;
  empresaId: string;
  usuarioId: string;
};

function converterValidade(validade: string) {
  return new Date(`${validade}T12:00:00.000Z`);
}

export async function cadastrarLoteNoProduto({
  produtoId,
  empresaId,
  usuarioId,
  dados,
}: CadastrarLoteParams) {
  return criarLoteComMovimentacao({
    produtoId,
    empresaId,
    usuarioId,
    numero: dados.numero,
    validade: converterValidade(dados.validade),
    quantidade: dados.quantidade,
  });
}

export async function atualizarLoteDoProduto({
  produtoId,
  loteId,
  empresaId,
  usuarioId,
  dados,
}: AtualizarLoteParams) {
  return atualizarLoteComMovimentacao({
    produtoId,
    loteId,
    empresaId,
    usuarioId,
    numero: dados.numero,
    validade: converterValidade(dados.validade),
    quantidade: dados.quantidade,
  });
}

export async function excluirLoteDoProduto({
  produtoId,
  loteId,
  empresaId,
  usuarioId,
}: ExcluirLoteParams) {
  return excluirLoteComMovimentacao({
    produtoId,
    loteId,
    empresaId,
    usuarioId,
  });
}