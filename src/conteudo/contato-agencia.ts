/* ---------------------------------------------------------------------------
   Contato de agência ("Falar com a gente"): as opções do formulário.

   Os ids vão para a API do app (POST /api/v1/publico/leads), que só aceita
   estes. A API do site (CONTATO em api/src/validar.ts) confere os mesmos:
   mudou um id aqui, mude lá também (o pnpm testar:api confere).
--------------------------------------------------------------------------- */

export const EQUIPE_AGENCIA = [
  { id: "1", rotulo: "Só eu" },
  { id: "2-5", rotulo: "2 a 5 pessoas" },
  { id: "6-15", rotulo: "6 a 15 pessoas" },
  { id: "16+", rotulo: "16 ou mais" },
] as const;

export const VIAGENS_AGENCIA = [
  { id: "ate-10", rotulo: "Até 10" },
  { id: "11-30", rotulo: "De 11 a 30" },
  { id: "31-100", rotulo: "De 31 a 100" },
  { id: "100+", rotulo: "Mais de 100" },
] as const;

export type EquipeAgencia = (typeof EQUIPE_AGENCIA)[number]["id"];
export type ViagensAgencia = (typeof VIAGENS_AGENCIA)[number]["id"];

export interface PedidoContato {
  nome: string;
  agencia: string;
  email: string;
  whatsapp: string;
  cidade?: string;
  equipe?: EquipeAgencia;
  viagensMes?: ViagensAgencia;
  mensagem?: string;
  /** armadilha para robôs: gente não vê nem preenche */
  website?: string;
}
