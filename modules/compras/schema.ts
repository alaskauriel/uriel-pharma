import { z } from "zod";

export const itemCompraSchema = z.object({
  produtoId: z.string().min(1),
  quantidade: z.coerce.number().int().positive(),
  precoUnitario: z.coerce.number().positive(),
});

export const compraSchema = z.object({
  fornecedorId: z.string().min(1, "Selecione o fornecedor."),
  dataPrevista: z.string().optional(),
  observacoes: z.string().optional(),
  itens: z.array(itemCompraSchema).min(1, "Adicione pelo menos um produto."),
});

export const recebimentoItemSchema = z.object({
  compraItemId: z.string().min(1),
  quantidade: z.coerce.number().int().positive(),
  numeroLote: z.string().trim().min(1),
  validade: z.string().min(1),
});

export const recebimentoSchema = z.object({ itens: z.array(recebimentoItemSchema).min(1) });

export type CompraActionState = { sucesso: boolean; mensagem: string };
