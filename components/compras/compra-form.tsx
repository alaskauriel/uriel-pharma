"use client";

import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { criarCompra } from "@/modules/compras/actions";
import type { CompraActionState } from "@/modules/compras/schema";

type Fornecedor = { id: string; nome: string };
type Produto = { id: string; nome: string; precoCompra: number };
type Item = { chave: number; produtoId: string; quantidade: number; precoUnitario: number };

type Props = { fornecedores: Fornecedor[]; produtos: Produto[] };
const inicial: CompraActionState = { sucesso: false, mensagem: "" };

export function CompraForm({ fornecedores, produtos }: Props) {
  const [estado, formAction, pendente] = useActionState(criarCompra, inicial);
  const [sequencia, setSequencia] = useState(2);
  const [itens, setItens] = useState<Item[]>([{ chave: 1, produtoId: produtos[0]?.id ?? "", quantidade: 1, precoUnitario: produtos[0]?.precoCompra ?? 0 }]);

  const total = useMemo(() => itens.reduce((soma, item) => soma + item.quantidade * item.precoUnitario, 0), [itens]);
  const atualizar = (chave: number, dados: Partial<Item>) => setItens((atuais) => atuais.map((item) => item.chave === chave ? { ...item, ...dados } : item));

  function selecionarProduto(chave: number, produtoId: string) {
    const produto = produtos.find((p) => p.id === produtoId);
    atualizar(chave, { produtoId, precoUnitario: produto?.precoCompra ?? 0 });
  }

  function adicionarItem() {
    setItens((atuais) => [...atuais, { chave: sequencia, produtoId: produtos[0]?.id ?? "", quantidade: 1, precoUnitario: produtos[0]?.precoCompra ?? 0 }]);
    setSequencia((valor) => valor + 1);
  }

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="itens" value={JSON.stringify(itens.map(({ produtoId, quantidade, precoUnitario }) => ({ produtoId, quantidade, precoUnitario })))} />

      {estado.mensagem ? <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{estado.mensagem}</div> : null}

      <div className="grid gap-5 rounded-2xl border bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="fornecedorId">Fornecedor</Label><select id="fornecedorId" name="fornecedorId" required className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="">Selecione...</option>{fornecedores.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}</select></div>
        <div className="space-y-2"><Label htmlFor="dataPrevista">Previsão de entrega</Label><Input id="dataPrevista" name="dataPrevista" type="date" /></div>
        <div className="space-y-2 md:col-span-2"><Label htmlFor="observacoes">Observações</Label><Textarea id="observacoes" name="observacoes" placeholder="Condições, referência do pedido ou instruções..." /></div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-6 py-4"><div><h2 className="font-semibold text-slate-900">Itens do pedido</h2><p className="text-sm text-slate-500">Adicione os produtos que serão comprados.</p></div><Button type="button" onClick={adicionarItem}><Plus className="h-4 w-4" />Adicionar item</Button></div>
        <div className="space-y-4 p-6">
          {itens.map((item, indice) => (
            <div key={item.chave} className="grid gap-4 rounded-xl border p-4 md:grid-cols-[1fr_140px_160px_48px] md:items-end">
              <div className="space-y-2"><Label>Produto {indice + 1}</Label><select value={item.produtoId} onChange={(e) => selecionarProduto(item.chave, e.target.value)} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm">{produtos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></div>
              <div className="space-y-2"><Label>Quantidade</Label><Input type="number" min="1" step="1" value={item.quantidade} onChange={(e) => atualizar(item.chave, { quantidade: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Preço unitário</Label><Input type="number" min="0.01" step="0.01" value={item.precoUnitario} onChange={(e) => atualizar(item.chave, { precoUnitario: Number(e.target.value) })} /></div>
              <button type="button" aria-label="Remover item" disabled={itens.length === 1} onClick={() => setItens((atuais) => atuais.filter((atual) => atual.chave !== item.chave))} className="inline-flex h-9 items-center justify-center rounded-lg border text-red-600 hover:bg-red-50 disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <div className="flex justify-end border-t bg-slate-50 px-6 py-4"><p className="text-lg font-bold text-slate-900">Total: {total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p></div>
      </div>

      <div className="flex justify-end gap-3"><Link href="/dashboard/compras" className="inline-flex h-9 items-center rounded-lg border px-4 text-sm font-medium hover:bg-slate-50">Cancelar</Link><Button type="submit" disabled={pendente || fornecedores.length === 0 || produtos.length === 0}>{pendente ? "Criando pedido..." : "Criar pedido de compra"}</Button></div>
    </form>
  );
}
