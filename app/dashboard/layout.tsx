import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sessao = await auth();

  if (!sessao?.user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppHeader nomeUsuario={sessao.user.name ?? "Usuário"} />

        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}