import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, PerfilUsuario } from "../lib/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL não foi definida no arquivo .env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const senhaHash = await bcrypt.hash("TroqueEstaSenha123!", 12);

  const empresa = await prisma.empresa.upsert({
    where: {
      cnpj: "00000000000191",
    },
    update: {},
    create: {
      nome: "Uriel Pharma Demo",
      cnpj: "00000000000191",
      telefone: "(00) 00000-0000",
      email: "contato@urielpharma.local",
    },
  });

  const usuario = await prisma.usuario.upsert({
    where: {
      email: "lucasurielcp@gmail.com",
    },
    update: {
      nome: "Lucas Uriel",
      senha: senhaHash,
      perfil: PerfilUsuario.ADMIN,
      ativo: true,
      empresaId: empresa.id,
      deletedAt: null,
    },
    create: {
      nome: "Lucas Uriel",
      email: "lucasurielcp@gmail.com",
      senha: senhaHash,
      perfil: PerfilUsuario.ADMIN,
      ativo: true,
      empresaId: empresa.id,
    },
  });

  console.log("Empresa criada:", empresa.nome);
  console.log("Administrador criado:", usuario.email);
}

main()
  .catch((error: unknown) => {
    console.error("Erro ao criar administrador:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });