import { z } from "zod";

function dataValida(valor: string) {
  const data = new Date(`${valor}T12:00:00.000Z`);

  return !Number.isNaN(data.getTime());
}

function dataNaoEstaNoPassado(valor: string) {
  const validade = new Date(`${valor}T12:00:00.000Z`);

  const hoje = new Date();
  hoje.setUTCHours(0, 0, 0, 0);

  return validade >= hoje;
}

export const loteSchema = z.object({
  numero: z
    .string()
    .trim()
    .min(1, "Informe o número do lote.")
    .max(50, "O número do lote deve ter no máximo 50 caracteres."),

  validade: z
    .string()
    .min(1, "Informe a data de validade.")
    .refine(dataValida, "Informe uma data de validade válida.")
    .refine(
      dataNaoEstaNoPassado,
      "A validade não pode estar no passado.",
    ),

  quantidade: z.coerce
    .number({
      error: "Informe uma quantidade válida.",
    })
    .int("A quantidade deve ser um número inteiro.")
    .positive("A quantidade deve ser maior que zero."),
});

export type LoteFormData = z.infer<typeof loteSchema>;

export type LoteActionState = {
  sucesso: boolean;
  mensagem: string;
  erros?: Partial<Record<keyof LoteFormData, string[]>>;
};