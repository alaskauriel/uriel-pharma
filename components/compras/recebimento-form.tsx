"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { receberCompra } from "@/modules/compras/actions";
import type { CompraActionState } from "@/modules/compras/schema";

type Item = { id: string; produtoNome: string; pendente: number };
type Linha = { compraItemId: string; quantidade: number; numeroLote: string; validade: string };
type Props = { compraId: string; itens: Item[] };
const inicial: CompraActionState = { sucesso: false, mensagem: "" };

export function RecebimentoForm({ compraId, itens }: Props) {
  const acao = receberCompra.bind(null, compraId);
  const [estado, formAction, pendente] = useActionState(acao, inicial);
  const [linhas, setLinhas] = useState<Linha[]>(itens.map((item) => ({ compraItemId: item.id, quantidade: item.pendente, numeroLote: "", validade: "" })));
  const atualizar = (id: string, dados: Partial<Linha>) => setLinhas((atuais) => atuais.map((linha) => linha.compraItemId === id ? { ...linha, ...dados } : linha));

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="itens" value={JSON.stringify(linhas)} />
      {estado.mensagem ? <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{estado.mensagem}</div> : null}
      <div className="space-y-4">
        {itens.map((item) => {
          const linha = linhas.find((l) => l.compraItemId === item.id)!;
          return <div key={item.id} className="grid gap-4 rounded-2xl border bg-white p-5 shadow-sm md:grid-cols-[1fr_140px_180px_180px] md:items-end"><div><p className="font-semibold text-slate-900">{item.produtoNome}</p><p className="mt-1 text-sm text-slate-500">Pendente: {item.pendente} unidade(s)</p></div><div className="space-y-2"><Label>Receber</Label><Input type="number" min="1" max={item.pendente} value={linha.quantidade} onChange={(e) => atualizar(item.id, { quantidade: Number(e.target.value) })} required /></div><div className="space-y-2"><Label>Número do lote</Label><Input value={linha.numeroLote} onChange={(e) => atualizar(item.id, { numeroLote: e.target.value })} required /></div><div className="space-y-2"><Label>Validade</Label><Input type="date" value={linha.validade} onChange={(e) => atualizar(item.id, { validade: e.target.value })} required /></div></div>;
        })}
      </div>
      <div className="flex justify-end gap-3"><Link href={`/dashboard/compras/${compraId}`} className="inline-flex h-9 items-center rounded-lg border px-4 text-sm font-medium hover:bg-slate-50">Cancelar</Link><Button type="submit" disabled={pendente}>{pendente ? "Recebendo..." : "Confirmar recebimento"}</Button></div>
    </form>
  );
}
