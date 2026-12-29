import { plural } from "@/lib/format";
import { foto } from "./imagens";

/* ---------------------------------------------------------------------------
   Conteúdo do site: marca, abertura, comparativo, destaques, recursos, empresa,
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
export const URL_APP = "https://app.sejaseuguia.com";
export const URL_CADASTRO = `${URL_APP}/cadastro`;
export const URL_ENTRAR = `${URL_APP}/login`;

/** o fecho da campanha (último criativo) */
export const SLOGAN = { titulo: "O mundo do seu jeito", texto: "Planeje, explore, descubra e compartilhe experiências." };

/** A abertura: a capa e o fim do Dia 1 na maquete (components/secoes/Abertura.tsx). */
export const ABERTURA = {
  titulo: "Sua viagem, hora a hora",
  texto: "Diga para onde vai. Em minutos você recebe cada dia pronto, com mapa e horários, saindo do seu hotel.",
  fimTitulo: ["Um dia pronto.", "Os outros também."],
  fimTexto: `O ${MARCA} faz isso em qualquer cidade do mundo, em viagens de até 30 dias.`,
};

/**
 * O que o app faz, contado nas paradas do Dia 1: o hotel e as seis de exemplo-paris.ts, na mesma ordem.
 * Hora, foto e trajeto vêm do exemplo. Só entra o que o plano Grátis tem (ou a venda do parceiro).
 */
export const MOMENTOS = [
  { titulo: "Seu hotel", texto: "Cada dia sai da porta da sua hospedagem e termina nela." },
  { titulo: "Torre Eiffel", texto: "Toda parada já vem com a hora de chegar e a de sair." },
  { titulo: "Almoço na Rue Cler", texto: "O almoço entra no plano, perto de onde você já está." },
  { titulo: "Trocadéro", texto: "O que fica perto entra no mesmo dia. Nada de cruzar a cidade à toa." },
  { titulo: "Arco do Triunfo", texto: "A pé, de metrô ou de táxi: o tempo do trajeto já está na conta." },
  { titulo: "Champs-Élysées", texto: "Quer mudar a ordem? Os horários se refazem sozinhos." },
  { titulo: "Cruzeiro no Sena", texto: "Ingressos e passeios aparecem no dia certo, em sites parceiros." },
];

/** Planejar sozinho x com o app: cada par responde a uma dor. */
export const COMPARATIVO = [
  { antes: "Horas em blogs, vídeos e mapas soltos", depois: "Cada dia pronto em minutos" },
  { antes: "Vai e volta pela cidade sem necessidade", depois: "O que fica perto entra no mesmo dia" },
  { antes: "Anotações perdidas no WhatsApp", depois: "Tudo num lugar só, no celular" },
  { antes: "Mudou um passeio, refaz tudo à mão", depois: "Os horários se refazem sozinhos" },
];

export interface Destaque {
  titulo: string;
  texto: string;
  /** a condição de uso: de quem é a venda ou de que plano é o recurso */
  nota: string;
}

/** Os três vídeos do app (components/secoes/VejaOApp.tsx). */
export const VISAO_GERAL: Destaque = {
  titulo: "O roteiro de cada dia",
  texto: "Destino, datas, hotel e o que você gosta de fazer. O resto o app monta: paradas, horários, trajetos e mapa.",
  nota: "Dá para mudar tudo depois, sem gastar outro roteiro.",
};

/** A venda é do parceiro: o app só leva até ele (src/lib/ofertas.ts do app). */
export const INGRESSOS: Destaque = {
  titulo: "Ingressos no dia certo",
  texto: "Entradas, visitas guiadas e transfer aparecem no dia em que você vai precisar, sem procurar site por site.",
  nota: "A compra é feita no site de parceiros como GetYourGuide e Civitatis. A oferta varia conforme o destino.",
};

/** O que a assistente faz está em src/domain/assistente/prompt.ts da API do app (não prometa tradução de cardápio). */
export const ASSISTENTE: Destaque = {
  titulo: "Um guia no seu bolso",
  texto: "Fotografe um monumento ou uma obra de arte e ouça a história em português. Pergunte o que tem por perto ou quanto já gastou.",
  nota: "A assistente com IA faz parte do Premium.",
};

/** O modo viagem, para experimentar (components/secoes/ModoViagem.tsx). */
export const MODO_VIAGEM = {
  titulo: "Mudou o plano? O dia se refaz",
  texto: "Durante a viagem, o app mostra onde você está e o que vem depois. Escolha um imprevisto e veja o dia mudar.",
  nota: "O modo viagem faz parte do Premium.",
};

export type IdImprevisto = "chuva" | "tempo" | "ordem";

/**
 * O que o app faz hoje: passar uma parada para outro dia, encaixar o que ficou para trás e refazer os
 * horários na ordem nova. Nomes iguais aos de exemplo-paris.ts (sem o parêntese e sem "Avenida").
 * `hora` vazia: a parada foi para o Dia 4, que já passa por ali.
 */
export const IMPREVISTOS: Array<{ id: IdImprevisto; botao: string; resultado: string; dia: Array<{ nome: string; hora: string }> }> = [
  {
    id: "chuva",
    botao: "Choveu na hora do cruzeiro",
    resultado: "Cruzeiro no Dia 4, com o resto no lugar",
    dia: [
      { nome: "Torre Eiffel", hora: "09:30" },
      { nome: "Almoço: Rue Cler", hora: "12:12" },
      { nome: "Trocadéro", hora: "13:27" },
      { nome: "Arco do Triunfo", hora: "14:09" },
      { nome: "Champs-Élysées", hora: "15:25" },
      { nome: "Cruzeiro no Sena", hora: "" },
    ],
  },
  {
    id: "tempo",
    botao: "Não deu tempo de ver tudo",
    resultado: "As duas que faltaram foram para o Dia 4",
    dia: [
      { nome: "Torre Eiffel", hora: "09:30" },
      { nome: "Almoço: Rue Cler", hora: "12:12" },
      { nome: "Trocadéro", hora: "13:27" },
      { nome: "Arco do Triunfo", hora: "14:09" },
      { nome: "Champs-Élysées", hora: "" },
      { nome: "Cruzeiro no Sena", hora: "" },
    ],
  },
  {
    id: "ordem",
    botao: "Quero ir ao Arco antes",
    resultado: "Ordem nova, horários refeitos",
    dia: [
      { nome: "Torre Eiffel", hora: "09:30" },
      { nome: "Almoço: Rue Cler", hora: "12:12" },
      { nome: "Arco do Triunfo", hora: "13:30" },
      { nome: "Trocadéro", hora: "14:42" },
      { nome: "Champs-Élysées", hora: "15:30" },
      { nome: "Cruzeiro no Sena", hora: "16:42" },
    ],
  },
];

/** Para agências (B2B): o roteiro como um diferencial na venda da viagem. */
export const VANTAGENS_AGENCIA = [
  { titulo: "Sua marca no roteiro", texto: "Logo e contatos no PDF e na página do cliente." },
  { titulo: "Envio pelo WhatsApp", texto: "O cliente abre o roteiro com mapa num toque." },
  { titulo: "Sem digitar duas vezes", texto: "Destino, datas e hotel vêm da viagem que você vendeu." },
  { titulo: "Ninguém embarca sem roteiro", texto: "O painel avisa quem viaja em 30 dias e ainda não recebeu." },
];

/** Só o que o plano Grátis tem: o bloco dos planos promete isso (recursos pagos: src/lib/recursos.ts do app). */
export const RECURSOS = [
  { titulo: "PDF com letra grande", texto: "Com o mapa do dia e caixas para marcar." },
  { titulo: "Abre sem internet", texto: "O roteiro fica salvo no celular." },
  { titulo: "Link para a família", texto: "Quem recebe abre sem criar conta." },
  { titulo: "Até 6 cidades", texto: "Tudo na mesma viagem, em até 30 dias." },
  { titulo: "No seu ritmo", texto: "Tranquilo ou intenso, com menos escadas se quiser." },
  { titulo: "Gastos da viagem", texto: "Anote e veja o total por categoria." },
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

export interface PlanoPago {
  id: "avulso" | "mensal" | "anual";
  nome: string;
  preco: string;
  periodo: string;
  descricao: string;
  recursos: string;
}

/** Os planos pagos, com o que cada um acrescenta ao grátis. */
export const planosPagos = ({ mensal, anual, avulso }: PrecosViajante): PlanoPago[] => [
  {
    /* o nome é fixo: na Stripe ele é um nome interno ("Roteiro Avulso B2C") */
    id: "avulso",
    nome: "Roteiro avulso",
    preco: reais(avulso.preco),
    periodo: "por roteiro",
    descricao: "Para uma viagem, no PIX ou no cartão.",
    recursos: "Mais 1 roteiro completo, com tudo o que vem no grátis.",
  },
  {
    id: "mensal",
    nome: mensal.nome,
    preco: reais(mensal.preco),
    periodo: "por mês",
    descricao: "Cancele quando quiser.",
    recursos: "10 roteiros por mês, assistente com IA e foto, e o modo viagem.",
  },
  {
    id: "anual",
    nome: anual.nome,
    preco: reais(anual.preco),
    periodo: "por ano",
    descricao: `Sai por ${reais(anual.preco / 12)} por mês.`,
    recursos: "Tudo do mensal, o ano inteiro.",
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
