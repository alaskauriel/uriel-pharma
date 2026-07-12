-- DropForeignKey
ALTER TABLE "Lote" DROP CONSTRAINT "Lote_produtoId_fkey";

-- CreateIndex
CREATE INDEX "Lote_produtoId_idx" ON "Lote"("produtoId");

-- AddForeignKey
ALTER TABLE "Lote" ADD CONSTRAINT "Lote_produtoId_fkey" FOREIGN KEY ("produtoId") REFERENCES "Produto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
