import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function obterUsuarioDaSessao() {
  const sessao = await auth();

  if (!sessao?.user?.email) {
    redirect("/login");
  }

  const usuario = await prisma.usuario.findUnique({
    where: { email: sessao.user.email },
    select: {
      id: true,
      nome: true,
      email: true,
      empresaId: true,
      perfil: true,
      ativo: true,
      deletedAt: true,
    },
  });

  if (!usuario || !usuario.ativo || usuario.deletedAt) {
    redirect("/login");
  }

  return usuario;
}
