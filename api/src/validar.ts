/* ---------------------------------------------------------------------------
   Validação do que chega à API, com as mesmas regras do formulário do site
   (src/lib/validar.ts). O site já valida, mas a API é pública: qualquer um
   pode chamá-la direto.
--------------------------------------------------------------------------- */

/** Texto livre sem espaços nem os caracteres que fazem a célula virar fórmula numa planilha (= + - @) no começo. */
export function semFormula(valor: unknown, max = 120): string | null {
  return typeof valor === "string" ? valor.trim().replace(/^[\s=+@-]+/, "").slice(0, max) || null : null;
}

/** e-mail comum, que não começa com caractere de fórmula */
const EMAIL = /^[^\s@=+-][^\s@]*@[^\s@]+\.[^\s@]{2,}$/;

/** Resposta de escolha única: vazia vira null; fora da lista, `false` (inválida). */
function escolha(valor: unknown, aceitas: readonly string[]): string | null | false {
  if (valor == null || valor === "") return null;
  return typeof valor === "string" && aceitas.includes(valor) ? valor : false;
}

/* ---------------------------------------------------------------------------
   Contato de agência (POST /api/contato-agencia). Os ids de equipe e de
   viagens são os que a API do app aceita (src/conteudo/contato-agencia.ts).
--------------------------------------------------------------------------- */

export const CONTATO = {
  equipe: ["1", "2-5", "6-15", "16+"],
  viagensMes: ["ate-10", "11-30", "31-100", "100+"],
} as const;

/** o corpo repassado à API do app (POST /api/v1/publico/leads) */
export interface Contato {
  nome: string;
  agencia: string;
  email: string;
  whatsapp: string;
  cidade?: string;
  equipe?: string;
  viagensMes?: string;
  mensagem?: string;
  origem: "site";
}

/** `robo`: o campo escondido veio preenchido; quem chama responde como se tivesse dado certo e não envia nada */
export function validarContato(corpo: unknown): { ok: true; contato: Contato; robo: boolean } | { ok: false; erro: string } {
  if (!corpo || typeof corpo !== "object") return { ok: false, erro: "Envie o pedido em JSON." };
  const d = corpo as Record<string, unknown>;

  const nome = semFormula(d.nome);
  if (!nome || nome.length < 2) return { ok: false, erro: "Informe o seu nome." };
  const agencia = semFormula(d.agencia);
  if (!agencia || agencia.length < 2) return { ok: false, erro: "Informe o nome da agência." };

  const email = typeof d.email === "string" ? d.email.trim().toLowerCase() : "";
  if (email.length > 160 || !EMAIL.test(email)) return { ok: false, erro: "E-mail inválido." };

  const whatsapp = semFormula(d.whatsapp, 20);
  const digitos = whatsapp?.replace(/\D/g, "").length ?? 0;
  if (!whatsapp || (digitos !== 10 && digitos !== 11)) return { ok: false, erro: "WhatsApp inválido: use (99) 99999-9999." };

  const equipe = escolha(d.equipe, CONTATO.equipe);
  if (equipe === false) return { ok: false, erro: "Resposta inválida em equipe." };
  const viagensMes = escolha(d.viagensMes, CONTATO.viagensMes);
  if (viagensMes === false) return { ok: false, erro: "Resposta inválida em viagensMes." };

  const cidade = semFormula(d.cidade, 80);
  const mensagem = semFormula(d.mensagem, 1000);
  return {
    ok: true,
    robo: typeof d.website === "string" && d.website.trim() !== "",
    contato: {
      nome,
      agencia,
      email,
      whatsapp,
      ...(cidade && { cidade }),
      ...(equipe && { equipe }),
      ...(viagensMes && { viagensMes }),
      ...(mensagem && { mensagem }),
      origem: "site",
    },
  };
}
