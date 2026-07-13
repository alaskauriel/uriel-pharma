CREATE TYPE "StatusCompra" AS ENUM ('ABERTA', 'PARCIAL', 'RECEBIDA', 'CANCELADA');

CREATE TABLE "Fornecedor" (
  "id" TEXT NOT NULL,
  "razaoSocial" TEXT NOT NULL,
  "nomeFantasia" TEXT,
  "cnpj" TEXT NOT NULL,
  "telefone" TEXT,
  "email" TEXT,
  "contato" TEXT,
  "observacoes" TEXT,
  "ativo" BOOLEAN NOT NULL DEFAULT true,
  "empresaId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Fornecedor_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Compra" (
  "id" TEXT NOT NULL,
  "numero" SERIAL NOT NULL,
  "status" "StatusCompra" NOT NULL DEFAULT 'ABERTA',
  "observacoes" TEXT,
  "dataPrevista" TIMESTAMP(3),
  "empresaId" TEXT NOT NULL,
  "fornecedorId" TEXT NOT NULL,
  "usuarioId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Compra_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CompraItem" (
  "id" TEXT NOT NULL,
  "quantidade" INTEGER NOT NULL,
  "quantidadeRecebida" INTEGER NOT NULL DEFAULT 0,
  "precoUnitario" DECIMAL(65,30) NOT NULL,
  "compraId" TEXT NOT NULL,
  "produtoId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CompraItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RecebimentoCompra" (
  "id" TEXT NOT NULL,
  "compraId" TEXT NOT NULL,
  "usuarioId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RecebimentoCompra_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RecebimentoCompraItem" (
  "id" TEXT NOT NULL,
  "quantidade" INTEGER NOT NULL,
  "recebimentoId" TEXT NOT NULL,
  "compraItemId" TEXT NOT NULL,
  "loteId" TEXT,
  CONSTRAINT "RecebimentoCompraItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Fornecedor_empresaId_cnpj_key" ON "Fornecedor"("empresaId", "cnpj");
CREATE INDEX "Fornecedor_empresaId_razaoSocial_idx" ON "Fornecedor"("empresaId", "razaoSocial");
CREATE UNIQUE INDEX "Compra_numero_key" ON "Compra"("numero");
CREATE INDEX "Compra_empresaId_status_createdAt_idx" ON "Compra"("empresaId", "status", "createdAt");
CREATE INDEX "Compra_fornecedorId_idx" ON "Compra"("fornecedorId");
CREATE UNIQUE INDEX "CompraItem_compraId_produtoId_key" ON "CompraItem"("compraId", "produtoId");
CREATE INDEX "CompraItem_produtoId_idx" ON "CompraItem"("produtoId");
CREATE INDEX "RecebimentoCompra_compraId_createdAt_idx" ON "RecebimentoCompra"("compraId", "createdAt");
CREATE INDEX "RecebimentoCompraItem_recebimentoId_idx" ON "RecebimentoCompraItem"("recebimentoId");
CREATE INDEX "RecebimentoCompraItem_compraItemId_idx" ON "RecebimentoCompraItem"("compraItemId");
CREATE INDEX "RecebimentoCompraItem_loteId_idx" ON "RecebimentoCompraItem"("loteId");

ALTER TABLE "Fornecedor" ADD CONSTRAINT "Fornecedor_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Compra" ADD CONSTRAINT "Compra_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Compra" ADD CONSTRAINT "Compra_fornecedorId_fkey" FOREIGN KEY ("fornecedorId") REFERENCES "Fornecedor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Compra" ADD CONSTRAINT "Compra_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CompraItem" ADD CONSTRAINT "CompraItem_compraId_fkey" FOREIGN KEY ("compraId") REFERENCES "Compra"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CompraItem" ADD CONSTRAINT "CompraItem_produtoId_fkey" FOREIGN KEY ("produtoId") REFERENCES "Produto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RecebimentoCompra" ADD CONSTRAINT "RecebimentoCompra_compraId_fkey" FOREIGN KEY ("compraId") REFERENCES "Compra"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecebimentoCompra" ADD CONSTRAINT "RecebimentoCompra_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RecebimentoCompraItem" ADD CONSTRAINT "RecebimentoCompraItem_recebimentoId_fkey" FOREIGN KEY ("recebimentoId") REFERENCES "RecebimentoCompra"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecebimentoCompraItem" ADD CONSTRAINT "RecebimentoCompraItem_compraItemId_fkey" FOREIGN KEY ("compraItemId") REFERENCES "CompraItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RecebimentoCompraItem" ADD CONSTRAINT "RecebimentoCompraItem_loteId_fkey" FOREIGN KEY ("loteId") REFERENCES "Lote"("id") ON DELETE SET NULL ON UPDATE CASCADE;
