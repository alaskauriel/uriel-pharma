import { Bell, Search } from "lucide-react";

import { Input } from "@/components/ui/input";

type AppHeaderProps = {
  nomeUsuario: string;
};

export function AppHeader({ nomeUsuario }: AppHeaderProps) {
  return (
    <header className="flex h-20 items-center justify-between border-b bg-white px-6">
      <div>
        <p className="text-sm text-slate-500">Bem-vindo ao sistema</p>
        <h1 className="text-xl font-semibold text-slate-900">
          Olá, {nomeUsuario}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <Input
            className="w-72 pl-9"
            placeholder="Pesquisar no sistema..."
          />
        </div>

        <button
          type="button"
          aria-label="Notificações"
          className="rounded-full border p-2 text-slate-600 transition hover:bg-slate-100"
        >
          <Bell className="h-5 w-5" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-semibold text-white">
          {nomeUsuario.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}