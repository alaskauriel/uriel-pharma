import { z } from "zod";

export const produtoSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(2, "Informe um nome com pelo menos 2 caracteres."),

  codigoBarras: z
    .string()
    .trim()
    .optional()
    .transform((valor) => valor || undefined),

  categoria: z
    .string()
    .trim()
    .min(2, "Informe a categoria."),

  precoCompra: z.coerce
    .number()
    .min(0, "O preço de compra não pode ser negativo."),

  precoVenda: z.coerce
    .number()
    .positive("O preço de venda deve ser maior que zero."),

  estoque: z.coerce
    .number()
    .int("O estoque deve ser um número inteiro.")
    .min(0, "O estoque não pode ser negativo."),
});

export type ProdutoFormData = z.infer<typeof produtoSchema>;

export type ProdutoActionState = {
  sucesso: boolean;
  mensagem: string;
  erros?: Partial<Record<keyof ProdutoFormData, string[]>>;
};