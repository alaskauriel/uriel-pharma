const indicadores = [
  {
    titulo: "Vendas hoje",
    valor: "R$ 0,00",
    descricao: "Nenhuma venda registrada",
    destaque: "text-slate-900",
  },
  {
    titulo: "Produtos cadastrados",
    valor: "0",
    descricao: "Catálogo ainda vazio",
    destaque: "text-slate-900",
  },
  {
    titulo: "Estoque baixo",
    valor: "0",
    descricao: "Nenhum alerta no momento",
    destaque: "text-amber-600",
  },
  {
    titulo: "Produtos vencendo",
    valor: "0",
    descricao: "Próximos 30 dias",
    destaque: "text-red-600",
  },
];

export default function DashboardPage() {
  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          Visão geral
        </h2>

        <p className="mt-1 text-slate-500">
          Acompanhe os principais indicadores da drogaria.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {indicadores.map((indicador) => (
          <article
            key={indicador.titulo}
            className="rounded-2xl border bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {indicador.titulo}
            </p>

            <p
              className={`mt-3 text-3xl font-bold ${indicador.destaque}`}
            >
              {indicador.valor}
            </p>

            <p className="mt-2 text-sm text-slate-400">
              {indicador.descricao}
            </p>
          </article>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <article className="min-h-80 rounded-2xl border bg-white p-6 shadow-sm xl:col-span-2">
          <h3 className="text-lg font-semibold text-slate-900">
            Desempenho de vendas
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            O gráfico será conectado às vendas posteriormente.
          </p>

          <div className="mt-8 flex h-48 items-center justify-center rounded-xl border border-dashed text-sm text-slate-400">
            Nenhum dado disponível
          </div>
        </article>

        <article className="min-h-80 rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Alertas do estoque
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Pendências que exigem atenção.
          </p>

          <div className="mt-8 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
            Nenhum alerta encontrado.
          </div>
        </article>
      </div>
    </section>
  );
}