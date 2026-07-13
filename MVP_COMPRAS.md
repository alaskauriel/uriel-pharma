# Pacote MVP — Compras e Fornecedores

Este pacote adiciona:

- CRUD de fornecedores;
- pedidos de compra com múltiplos produtos;
- recebimento total ou parcial;
- criação ou incremento automático de lotes;
- movimentação de estoque com origem `COMPRA`;
- atualização automática do status da compra;
- páginas de listagem e detalhes.

## Instalação no projeto local

Preserve o seu arquivo `.env` atual e execute na raiz do projeto:

```powershell
npm install
npx prisma migrate dev
npx prisma generate
npm run dev
```

A migration incluída é `20260713170000_modulo_compras`.

## Roteiro de teste

1. Abra **Fornecedores** e cadastre um fornecedor.
2. Abra **Compras** e crie um pedido com um ou mais produtos.
3. Abra o pedido e clique em **Receber mercadoria**.
4. Informe quantidade, número do lote e validade.
5. Confira o lote no produto e a movimentação `COMPRA` no Prisma Studio.
6. Faça um recebimento parcial para confirmar o status `PARCIAL`.
7. Receba o saldo restante para confirmar o status `RECEBIDA`.

## Observações

- Um lote com o mesmo número e produto terá seu saldo incrementado.
- A entrada e o histórico são gravados na mesma transação.
- Lotes vinculados a recebimentos podem ser excluídos; o recebimento permanece e o `loteId` é definido como nulo.
