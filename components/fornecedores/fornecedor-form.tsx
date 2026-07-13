"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { salvarFornecedor } from "@/modules/fornecedores/actions";
import type { FornecedorActionState } from "@/modules/fornecedores/schema";

const inicial: FornecedorActionState = { sucesso: false, mensagem: "" };

type Props = { fornecedor?: { id: string; razaoSocial: string; nomeFantasia: string | null; cnpj: string; telefone: string | null; email: string | null; contato: string | null; observacoes: string | null } };

export function FornecedorForm({ fornecedor }: Props) {
  const acao = salvarFornecedor.bind(null, fornecedor?.id ?? null);
  const [estado, formAction, pendente] = useActionState(acao, inicial);
  const erro = (campo: keyof NonNullable<typeof estado.erros>) => estado.erros?.[campo]?.[0];

  return (
    <form action={formAction} className="space-y-6 rounded-2xl border bg-white p-6 shadow-sm">
      {estado.mensagem ? <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{estado.mensagem}</div> : null}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2"><Label htmlFor="razaoSocial">Razão social</Label><Input id="razaoSocial" name="razaoSocial" defaultValue={fornecedor?.razaoSocial} required />{erro("razaoSocial") ? <p className="text-sm text-red-600">{erro("razaoSocial")}</p> : null}</div>
        <div className="space-y-2"><Label htmlFor="nomeFantasia">Nome fantasia</Label><Input id="nomeFantasia" name="nomeFantasia" defaultValue={fornecedor?.nomeFantasia ?? ""} /></div>
        <div className="space-y-2"><Label htmlFor="cnpj">CPF/CNPJ</Label><Input id="cnpj" name="cnpj" defaultValue={fornecedor?.cnpj} required />{erro("cnpj") ? <p className="text-sm text-red-600">{erro("cnpj")}</p> : null}</div>
        <div className="space-y-2"><Label htmlFor="telefone">Telefone</Label><Input id="telefone" name="telefone" defaultValue={fornecedor?.telefone ?? ""} /></div>
        <div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" name="email" type="email" defaultValue={fornecedor?.email ?? ""} />{erro("email") ? <p className="text-sm text-red-600">{erro("email")}</p> : null}</div>
        <div className="space-y-2"><Label htmlFor="contato">Pessoa de contato</Label><Input id="contato" name="contato" defaultValue={fornecedor?.contato ?? ""} /></div>
        <div className="space-y-2 md:col-span-2"><Label htmlFor="observacoes">Observações</Label><Textarea id="observacoes" name="observacoes" defaultValue={fornecedor?.observacoes ?? ""} /></div>
      </div>
      <div className="flex justify-end gap-3 border-t pt-5"><Link href="/dashboard/fornecedores" className="inline-flex h-8 items-center rounded-lg border px-3 text-sm font-medium hover:bg-slate-50">Cancelar</Link><Button type="submit" disabled={pendente}>{pendente ? "Salvando..." : "Salvar fornecedor"}</Button></div>
    </form>
  );
}
