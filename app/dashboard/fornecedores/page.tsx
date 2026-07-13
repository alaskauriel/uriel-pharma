import Link from "next/link";
import { Pencil, Plus } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { obterUsuarioDaSessao } from "@/lib/usuario-sessao";

export default async function FornecedoresPage() {
  const usuario = await obterUsuarioDaSessao();
  const fornecedores = await prisma.fornecedor.findMany({
    where: { empresaId: usuario.empresaId },
    orderBy: { razaoSocial: "asc" },
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-3xl font-bold text-slate-900">Fornecedores</h1><p className="mt-1 text-slate-500">Cadastre e gerencie os fornecedores da drogaria.</p></div>
        <Link href="/dashboard/fornecedores/novo" className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800"><Plus className="h-4 w-4" />Novo fornecedor</Link>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        {fornecedores.length === 0 ? <div className="p-12 text-center text-slate-500">Nenhum fornecedor cadastrado.</div> : (
          <div className="overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr><th className="px-6 py-3 text-left text-sm">Fornecedor</th><th className="px-6 py-3 text-left text-sm">CPF/CNPJ</th><th className="px-6 py-3 text-left text-sm">Contato</th><th className="px-6 py-3 text-left text-sm">Status</th><th className="px-6 py-3 text-right text-sm">Ações</th></tr></thead><tbody>{fornecedores.map((f) => <tr key={f.id} className="border-t"><td className="px-6 py-4"><p className="font-medium text-slate-900">{f.nomeFantasia || f.razaoSocial}</p>{f.nomeFantasia ? <p className="text-sm text-slate-500">{f.razaoSocial}</p> : null}</td><td className="px-6 py-4 text-slate-600">{f.cnpj}</td><td className="px-6 py-4 text-slate-600">{f.contato || f.telefone || f.email || "—"}</td><td className="px-6 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${f.ativo ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{f.ativo ? "Ativo" : "Inativo"}</span></td><td className="px-6 py-4 text-right"><Link href={`/dashboard/fornecedores/${f.id}`} className="inline-flex h-8 items-center gap-2 rounded-md border px-3 text-sm hover:bg-slate-50"><Pencil className="h-4 w-4" />Editar</Link></td></tr>)}</tbody></table></div>
        )}
      </div>
    </section>
  );
}
