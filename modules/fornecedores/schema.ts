import { z } from "zod";

export const fornecedorSchema = z.object({
  razaoSocial: z.string().trim().min(2, "Informe a razão social."),
  nomeFantasia: z.string().trim().optional(),
  cnpj: z.string().trim().min(11, "Informe o CPF/CNPJ do fornecedor."),
  telefone: z.string().trim().optional(),
  email: z.union([z.literal(""), z.string().email("Informe um e-mail válido.")]).optional(),
  contato: z.string().trim().optional(),
  observacoes: z.string().trim().optional(),
});

export type FornecedorFormData = z.infer<typeof fornecedorSchema>;
export type FornecedorActionState = {
  sucesso: boolean;
  mensagem: string;
  erros?: Partial<Record<keyof FornecedorFormData, string[]>>;
};
