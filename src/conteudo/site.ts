import { plural } from "@/lib/format";
import { foto } from "./imagens";

/* ---------------------------------------------------------------------------
   Conteúdo do site: marca, passos, comparativo, destaques, recursos, empresa,
   destinos, planos e dúvidas. Os números são os da base do app: 10 cidades
   verificadas, com 157 atrações (o app monta roteiro em qualquer cidade).
   Preços e roteiros grátis vêm do painel do app (lib/precos.ts). O plano de
   agência é sob medida, sem preço de tabela: a agência fala com a gente pelo
   formulário de contato. O que o site promete tem de existir no app.
   Quando a base mudar, atualize aqui. Não espalhe esses dados pelas seções.
--------------------------------------------------------------------------- */

/** nome do produto, como nos criativos da campanha (no protótipo do app, "Meu Guia") */
export const MARCA = "Seja Seu Guia";

/** o app, aberto ao público */
export const URL_APP = "https://sejaseuguia.com";
export const URL_CADASTRO = `${URL_APP}/cadastro`;
export const URL_ENTRAR = `${URL_APP}/login`;

/** o fecho da campanha (último criativo) */
export const SLOGAN = { titulo: "O mundo do seu jeito", texto: "Planeje, explore, descubra e compartilhe experiências." };

export type IdPasso = "conte" | "receba" | "leve";

/** Como funciona, em 3 passos. Tudo aqui é do roteiro grátis (nada do Premium). */
export const PASSOS: Array<{ id: IdPasso; titulo: string; texto: string }> = [
  { id: "conte", titulo: "Conte como é a viagem", texto: "Destino, datas, hotel e o que você gosta de fazer." },
  { id: "receba", titulo: "Receba os dias prontos", texto: "Cada dia sai do seu hotel, com horários, trajetos e mapa." },
  { id: "leve", titulo: "Leve no bolso", texto: "Abra no celular, mande para a família ou imprima." },
];

/** Planejar sozinho x com o app: cada par responde a uma dor. */
export const COMPARATIVO = [
  { antes: "Horas em blogs, vídeos e mapas soltos", depois: "O roteiro de cada dia pronto em minutos" },
  { antes: "Vai e volta pela cidade sem necessidade", depois: "O que fica perto entra no mesmo dia" },
  { antes: "Anotações perdidas no WhatsApp", depois: "Tudo num lugar só, no celular e no papel" },
  { antes: "Mudou um passeio, refaz tudo à mão", depois: "Os horários se refazem sozinhos" },
];

export interface Destaque {
  titulo: string;
  texto: string;
  itens: Array<{ titulo: string; texto: string }>;
  /** a condição de uso: de quem é a venda ou de que plano é o recurso */
  nota: string;
}

/** A venda é do parceiro: o app só leva até ele (src/lib/ofertas.ts do app). */
export const INGRESSOS: Destaque = {
  titulo: "Ingressos e passeios no dia certo",
  texto: "Você vê o que dá para reservar em cada dia do roteiro, sem procurar site por site.",
  itens: [
    { titulo: "Ingressos", texto: "Das atrações que já estão no seu roteiro." },
    { titulo: "Passeios e visitas guiadas", texto: "Opções no seu destino para completar o dia." },
    { titulo: "Transfer", texto: "Do aeroporto até a sua hospedagem." },
  ],
  nota: "A compra é feita no site de parceiros como GetYourGuide e Civitatis. A oferta varia conforme o destino.",
};

/** O que a assistente faz está em src/domain/assistente/prompt.ts da API do app (não prometa tradução de cardápio). */
export const ASSISTENTE: Destaque = {
  titulo: "Um guia particular no seu bolso",
  texto: "Fotografe um monumento ou uma obra de arte e ouça a história em português.",
  itens: [
    { titulo: "“O que é esta obra?”", texto: "A história e as curiosidades, sem alugar audioguia." },
    { titulo: "“O que tem perto de mim?”", texto: "Sugestões a partir de onde você está." },
    { titulo: "“Quanto já gastei?”", texto: "Ela conhece o seu roteiro e os gastos que você anotou." },
  ],
  nota: "A assistente com IA faz parte do Premium.",
};

/** A faixa escura do modo viagem. */
export const MODO_VIAGEM = {
  titulo: "Choveu? Atrasou? O roteiro se ajusta",
  texto: "Durante a viagem, o app mostra onde você está e qual é a próxima parada.",
  itens: ["O que ficou para trás entra nos próximos dias", "Mude a ordem, e os horários se refazem", "Um toque abre o caminho no Google Maps"],
  nota: "O modo viagem faz parte do Premium.",
};

export type IdRecurso = "pdf" | "offline" | "compartilhar" | "cidades" | "ritmo" | "gastos";

/** Só o que o plano Grátis tem: o título da seção promete isso (recursos pagos: src/lib/recursos.ts do app). */
export const RECURSOS: Array<{ id: IdRecurso; titulo: string; texto: string }> = [
  { id: "pdf", titulo: "PDF com letra grande", texto: "Para imprimir, com o mapa do dia e caixas para marcar." },
  { id: "offline", titulo: "Abre sem internet", texto: "O roteiro fica salvo no seu celular." },
  { id: "compartilhar", titulo: "Link para a família", texto: "Quem recebe abre sem criar conta." },
  { id: "cidades", titulo: "Até 6 cidades", texto: "Tudo na mesma viagem, em até 30 dias." },
  { id: "ritmo", titulo: "No seu ritmo", texto: "Tranquilo ou intenso, e com menos escadas se quiser." },
  { id: "gastos", titulo: "Gastos da viagem", texto: "Anote e veja o total por categoria." },
];

/** contato da empresa: é para este e-mail que chegam os pedidos das agências */
export const EMPRESA = {
  nome: MARCA,
  /* reserva: o endereço que vale é o do painel do app (lib/email-contato.ts) */
  email: "contato@sejaseuguia.com",
};

/** âncoras do cabeçalho e do rodapé, na ordem da página */
export const SECOES = [
  { id: "como-funciona", label: "Como funciona" },
  { id: "destinos", label: "Destinos" },
  { id: "planos", label: "Planos" },
  { id: "agencias", label: "Para agências" },
  { id: "duvidas", label: "Dúvidas" },
] as const;

/** "1 roteiro grátis" / "3 roteiros grátis" (a quantidade vem de usePrecos().roteirosGratis) */
export const textoGratis = (n: number) => plural(n, "roteiro grátis", "roteiros grátis");
/** "1 roteiro completo" / "3 roteiros completos" */
export const textoGratisCompleto = (n: number) => plural(n, "roteiro completo", "roteiros completos");

/** cidades com atrações verificadas pelo especialista, e quantas (o app aceita qualquer outra cidade) */
export const DESTINOS = [
  { id: "paris", nome: "Paris", pais: "França", verificadas: 39, capa: foto("1502602898657-3e91760cbb34", 800) },
  { id: "gramado-canela", nome: "Gramado e Canela", pais: "Brasil", verificadas: 22, capa: foto("1668717342589-722a71ddb579", 800) },
  { id: "roma", nome: "Roma", pais: "Itália", verificadas: 14, capa: foto("1555992828-ca4dbe41d294", 800) },
  { id: "amsterda", nome: "Amsterdã", pais: "Países Baixos", verificadas: 14, capa: foto("1584003564911-a7a321c84e1c", 800) },
  { id: "nova-york", nome: "Nova York", pais: "Estados Unidos", verificadas: 14, capa: foto("1485871981521-5b1fd3805eee", 800) },
  { id: "fortaleza", nome: "Fortaleza", pais: "Brasil", verificadas: 14, capa: foto("1621409928767-d0e0587b73f8", 800) },
  { id: "florenca", nome: "Florença", pais: "Itália", verificadas: 10, capa: foto("1541370976299-4d24ebbc9077", 800) },
  { id: "lisboa", nome: "Lisboa", pais: "Portugal", verificadas: 10, capa: foto("1585208798174-6cedd86e019a", 800) },
  { id: "buenos-aires", nome: "Buenos Aires", pais: "Argentina", verificadas: 10, capa: foto("1725499267114-15531716d101", 800) },
  { id: "rio-de-janeiro", nome: "Rio de Janeiro", pais: "Brasil", verificadas: 10, capa: foto("1544989164-22f292ae11b7", 800) },
];

export const TOTAL_VERIFICADAS = DESTINOS.reduce((s, d) => s + d.verificadas, 0);

export interface Plano {
  id: string;
  nome: string;
  preco: string;
  periodo: string;
  descricao: string;
  recursos: Array<string | { label: string; included: boolean }>;
  destaque?: boolean;
}

/** o que vem do painel do app: nome e preço, em reais, dos planos pagos e os roteiros grátis do cadastro */
export interface PrecosViajante {
  mensal: { nome: string; preco: number };
  anual: { nome: string; preco: number };
  avulso: { nome: string; preco: number };
  roteirosGratis: number;
}

/**
 * Reserva: o site mostra os do painel do app (Admin › Planos e preços), por `usePrecos()` em
 * lib/precos.ts. Estes só aparecem enquanto a resposta não chega ou se o app não responder.
 */
export const PRECOS_RESERVA: PrecosViajante = {
  mensal: { nome: "Premium mensal", preco: 38.88 },
  anual: { nome: "Premium anual", preco: 188.88 },
  avulso: { nome: "Roteiro avulso", preco: 8.88 },
  roteirosGratis: 3,
};

export const reais = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const BASE = ["Mapa do roteiro e PDF com letra grande", "Link para compartilhar, sem cadastro"];
const SO_PREMIUM = ["Assistente de viagem com IA e foto", "Modo viagem: você no mapa e dias que se reajustam"];
const semPremium = SO_PREMIUM.map((label) => ({ label, included: false }));

export const planosViajante = ({ mensal, anual, avulso, roteirosGratis }: PrecosViajante): Plano[] => [
  {
    id: "gratis",
    nome: "Grátis",
    preco: "R$ 0",
    periodo: "no cadastro",
    descricao: "Para testar, sem cartão.",
    recursos: [textoGratis(roteirosGratis), ...BASE, ...semPremium],
  },
  {
    /* o nome é fixo: na Stripe ele é um nome interno ("Roteiro Avulso B2C") */
    id: "avulso",
    nome: "Roteiro avulso",
    preco: reais(avulso.preco),
    periodo: "/roteiro",
    descricao: "Para uma viagem. No PIX ou cartão.",
    recursos: ["1 roteiro completo", ...BASE, ...semPremium],
  },
  {
    id: "mensal",
    nome: mensal.nome,
    preco: reais(mensal.preco),
    periodo: "/mês",
    descricao: "Cancele quando quiser.",
    recursos: ["10 roteiros por mês", ...BASE, ...SO_PREMIUM],
  },
  {
    id: "anual",
    nome: anual.nome,
    preco: reais(anual.preco),
    periodo: "/ano",
    descricao: `Sai por ${reais(anual.preco / 12)} por mês.`,
    recursos: ["10 roteiros por mês", ...BASE, ...SO_PREMIUM],
    destaque: true,
  },
];

/** quanto o anual economiza em relação a 12 meses do mensal, em % (arredondado para baixo) */
export const economiaAnual = ({ mensal, anual }: PrecosViajante) => Math.max(0, Math.floor((1 - anual.preco / (mensal.preco * 12)) * 100));

export const duvidas = ({ mensal, anual, avulso, roteirosGratis }: PrecosViajante) => [
  {
    id: "gratis",
    q: "É grátis mesmo?",
    a: `É. Todo cadastro ganha ${textoGratisCompleto(roteirosGratis)}, sem cartão de crédito e sem cobrança automática.`,
  },
  {
    id: "preco",
    q: "E depois dos roteiros grátis, quanto custa?",
    a: `Um roteiro avulso custa ${reais(avulso.preco)}, no PIX ou no cartão. Quem viaja mais pode assinar o ${mensal.nome}, por ${reais(mensal.preco)} por mês, ou o ${anual.nome}, por ${reais(anual.preco)} por ano. Os dois têm 10 roteiros por mês, a assistente com IA e o modo viagem.`,
  },
  {
    id: "cancelar",
    q: "Posso cancelar a assinatura?",
    a: "Quando quiser, sem multa. O acesso continua até o fim do período que você já pagou.",
  },
  {
    id: "comecar",
    q: "Preciso baixar um aplicativo?",
    a: "Não. Funciona no navegador do celular ou do computador, e você pode pôr na tela inicial como um app. Crie a conta, confirme o código que chega no seu e-mail e conte para onde vai. O roteiro costuma ficar pronto em cerca de um minuto.",
  },
  {
    id: "ia",
    q: "Dá para confiar num roteiro feito por IA?",
    a: `A IA escolhe os lugares pelos seus interesses, e o ${MARCA} confere no mapa: junta o que fica perto, respeita os dias de fechamento e calcula os horários a partir do seu hotel. Nas ${DESTINOS.length} cidades verificadas, um especialista conferiu cada atração. E você pode mudar o que quiser.`,
  },
  {
    id: "destinos",
    q: "Para quais destinos funciona?",
    a: "Para qualquer cidade do mundo, com até 6 cidades e 30 dias na mesma viagem. Fora das cidades verificadas, os lugares vêm de fontes como o Google Maps e o OpenStreetMap. Cidade pequena pode ter poucas opções, e você completa com os lugares que quiser.",
  },
  {
    id: "mudar",
    q: "Mudar o roteiro gasta outro crédito?",
    a: "Não. Trocar a ordem, mudar uma parada de dia ou adicionar um lugar seu não gasta nada. Só gerar tudo de novo usa mais um roteiro.",
  },
  {
    id: "ingressos",
    q: "Vocês vendem ingressos?",
    a: `Não. O app leva você ao site do parceiro, e a compra é feita lá. O ${MARCA} pode receber uma comissão do parceiro.`,
  },
  {
    id: "offline",
    q: "Funciona sem internet?",
    a: "O roteiro fica salvo no celular e abre sem internet depois que você já entrou no app. Para editar, gerar roteiros e falar com a assistente, precisa de conexão.",
  },
  {
    id: "dados",
    q: "O que vocês fazem com os meus dados?",
    a: `Neste site, só o formulário das agências pede dados, e eles servem para responder ao pedido. No app, você pode excluir a conta quando quiser, em Conta. Se você entrou na nossa lista de espera e quer sair dela, escreva para ${EMPRESA.email}.`,
  },
];
