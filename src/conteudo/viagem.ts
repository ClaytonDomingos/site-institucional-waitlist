import { MARCA } from "./site";
import { foto } from "./imagens";

/* ---------------------------------------------------------------------------
   Textos e opções da página de anúncio (/lp, src/pages/Viagem.tsx). Perfis
   e estilos têm os mesmos ids, nomes e fotos do questionário do app: a resposta
   segue para lá pelo endereço do cadastro (lib/viagem.ts).
   Aqui só entram perguntas que não custam nada. O que usa o Google Maps no app
   (as atrações da cidade, os imperdíveis e o hotel) fica para depois da conta.
--------------------------------------------------------------------------- */

export const CAPA = {
  titulo: "Para onde vai ser a sua próxima viagem?",
  texto: `O ${MARCA} monta cada dia, com mapa e horários.`,
  campo: "Digite a cidade",
};

export const PERGUNTAS = {
  datas: "Quando você vai?",
  grupo: "Quem vai com você?",
  estilos: "O que não pode faltar?",
};

export const CONTA = {
  titulo: "Falta só a sua conta",
  texto: "Suas respostas vão junto. No app, você diz onde vai ficar e o roteiro sai pronto.",
  botao: "Criar minha conta grátis",
};

/** as janelas da capa, em ordem (ids de DESTINOS); no celular aparecem as seis primeiras */
export const VITRINE = ["paris", "rio-de-janeiro", "lisboa", "nova-york", "gramado-canela", "roma", "amsterda", "buenos-aires", "florenca", "fortaleza"];

/** a asa sobre as nuvens: a janela de quem escolheu uma cidade sem foto nossa */
export const CEU = "1436491865332-7a61a109cc05";

export type Grupo = "sozinho" | "casal" | "familia_criancas" | "amigos";
export type Estilo = "cultural" | "gastronomico" | "religioso" | "natureza" | "compras" | "romantico" | "vida_noturna" | "parques";

export const GRUPOS: Array<{ id: Grupo; nome: string; texto: string; foto: string }> = [
  { id: "sozinho", nome: "Só eu", texto: "Liberdade total de horários", foto: foto("1503220317375-aaad61436b1b", 160, 160) },
  { id: "casal", nome: "Casal", texto: "Ritmo a dois, bons restaurantes", foto: foto("1474552226712-ac0f0961a954", 160, 160) },
  { id: "familia_criancas", nome: "Família", texto: "Programas para todas as idades", foto: foto("1475503572774-15a45e5d60b9", 160, 160) },
  { id: "amigos", nome: "Amigos", texto: "Programas animados e divididos", foto: foto("1539635278303-d4002c07eae3", 160, 160) },
];

export const ESTILOS: Array<{ id: Estilo; nome: string; foto: string }> = [
  { id: "cultural", nome: "Cultura", foto: foto("1566127444979-b3d2b654e3d7", 120, 120) },
  { id: "gastronomico", nome: "Gastronomia", foto: foto("1414235077428-338989a2e8c0", 120, 120) },
  { id: "natureza", nome: "Natureza", foto: foto("1501785888041-af3ef285b470", 120, 120) },
  { id: "compras", nome: "Compras", foto: foto("1483985988355-763728e1935b", 120, 120) },
  { id: "romantico", nome: "Romance", foto: foto("1494774157365-9e04c6720e47", 120, 120) },
  { id: "vida_noturna", nome: "Vida noturna", foto: foto("1543007630-9710e4a00a20", 120, 120) },
  { id: "parques", nome: "Parques temáticos", foto: foto("1513889961551-628c1e5e2ee9", 120, 120) },
  { id: "religioso", nome: "Fé", foto: foto("1548625149-fc4a29cf7092", 120, 120) },
];

/** o que aparece abaixo da pergunta, para quem quer saber antes */
export const AMOSTRA = {
  titulo: "Cada dia sai pronto assim",
  texto: "Este é o Dia 1 de um roteiro em Paris. O seu sai com as suas datas, saindo do seu hotel.",
};

/** quais dúvidas de conteudo/site.ts entram aqui */
export const DUVIDAS_DA_VIAGEM = ["gratis", "destinos", "comecar", "preco"];
