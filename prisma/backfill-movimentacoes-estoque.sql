INSERT INTO "MovimentacaoEstoque" (
  "id",
  "tipo",
  "origem",
  "quantidade",
  "saldoAnterior",
  "saldoPosterior",
  "observacao",
  "empresaId",
  "produtoId",
  "loteId",
  "usuarioId",
  "createdAt"
)
SELECT
  CONCAT('saldo_inicial_', lote."id"),
  'ENTRADA'::"TipoMovimentacaoEstoque",
  'SALDO_INICIAL'::"OrigemMovimentacaoEstoque",
  lote."quantidade",
  0,
  lote."quantidade",
  'Saldo inicial criado a partir de lote já existente.',
  produto."empresaId",
  lote."produtoId",
  lote."id",
  NULL,
  lote."createdAt"
FROM "Lote" AS lote
INNER JOIN "Produto" AS produto
  ON produto."id" = lote."produtoId"
WHERE lote."quantidade" > 0
  AND NOT EXISTS (
    SELECT 1
    FROM "MovimentacaoEstoque" AS movimentacao
    WHERE movimentacao."loteId" = lote."id"
  )
ON CONFLICT ("id") DO NOTHING;