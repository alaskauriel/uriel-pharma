import { FornecedorForm } from "@/components/fornecedores/fornecedor-form";

export default function NovoFornecedorPage() {
  return <section className="space-y-6"><div><h1 className="text-3xl font-bold text-slate-900">Novo fornecedor</h1><p className="mt-1 text-slate-500">Informe os dados comerciais do fornecedor.</p></div><FornecedorForm /></section>;
}
