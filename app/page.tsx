export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-slate-900">
          Uriel Pharma
        </h1>

        <p className="mt-4 text-xl text-slate-600">
          ERP Inteligente para Drogarias
        </p>

        <button className="mt-8 rounded-xl bg-emerald-500 px-8 py-4 text-white font-semibold hover:bg-emerald-600 transition">
          Entrar no Sistema
        </button>
      </div>
    </main>
  );
}