import visaoGeral from "@/assets/videos/visao-geral.mp4";
import visaoGeralCapa from "@/assets/videos/visao-geral.jpg";
import ingressos from "@/assets/videos/ingressos.mp4";
import ingressosCapa from "@/assets/videos/ingressos.jpg";
import assistente from "@/assets/videos/assistente.mp4";
import assistenteCapa from "@/assets/videos/assistente.jpg";

/* ---------------------------------------------------------------------------
   Vídeos do cliente (18 s, narrados, com legenda na imagem), recortados para
   tirar o fundo vazio de baixo. Dos cinco enviados, dois ficaram de fora por
   serem anúncios: um pede para clicar em "Saiba Mais" e o outro fala com quem
   já visitou o site (e traz preços gravados, que mudam no painel do app).
--------------------------------------------------------------------------- */

export const VIDEOS = {
  visaoGeral: {
    src: visaoGeral,
    capa: visaoGeralCapa,
    descricao: "Vídeo do app: o roteiro dia a dia, o mapa saindo do hotel, o PDF com letra grande e o modo viagem",
  },
  ingressos: {
    src: ingressos,
    capa: ingressosCapa,
    descricao: "Vídeo do app: a aba Ingressos, com os passeios e o transfer na chegada a Paris",
  },
  assistente: {
    src: assistente,
    capa: assistenteCapa,
    descricao: "Vídeo do app: a assistente reconhece a foto do Coliseu e conta a história dele em português",
  },
};
