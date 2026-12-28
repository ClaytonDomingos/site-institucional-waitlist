/* ---------------------------------------------------------------------------
   O filme da maquete: para onde a câmera olha, que horas são e quanto da rota
   já foi andado em cada momento do Dia 1. Os textos ficam em MOMENTOS
   (conteudo/site.ts), na mesma ordem.
--------------------------------------------------------------------------- */

export interface Vista {
  /** ponto para onde a câmera olha, em metros */
  x: number;
  y: number;
  z: number;
  dist: number;
  /** de que lado a câmera está: 0 = ao sul, 90 = a leste */
  giro: number;
  /** graus acima do chão */
  altura: number;
  /** o assunto sai do meio da tela para dar lugar ao texto (fração da tela) */
  desvioX: number;
  desvioY: number;
}

interface Tomada {
  hora: number;
  rota: number;
  brilho: number;
  vista: Omit<Vista, "desvioX" | "desvioY">;
}

/** uma por momento: abertura, hotel, as seis paradas e a noite */
export const TOMADAS: Tomada[] = [
  { hora: 5.5, rota: 7, brilho: 0, vista: { x: -420, y: 118, z: 330, dist: 1150, giro: 58, altura: 13 } },
  { hora: 9.2, rota: 0, brilho: 0, vista: { x: 290, y: 140, z: 630, dist: 720, giro: 80, altura: 15 } },
  { hora: 9.9, rota: 1, brilho: 0, vista: { x: -440, y: 125, z: 430, dist: 880, giro: 118, altura: 17 } },
  { hora: 12.3, rota: 2, brilho: 0, vista: { x: 330, y: 0, z: 630, dist: 520, giro: 28, altura: 40 } },
  { hora: 13.5, rota: 3, brilho: 0, vista: { x: -690, y: 85, z: 250, dist: 900, giro: 221, altura: 17 } },
  { hora: 14.3, rota: 4, brilho: 0, vista: { x: -430, y: 22, z: -1245, dist: 430, giro: 50, altura: 17 } },
  { hora: 15.5, rota: 5, brilho: 0, vista: { x: 170, y: 20, z: -970, dist: 720, giro: 64, altura: 18 } },
  { hora: 16.8, rota: 6, brilho: 0, vista: { x: 110, y: 62, z: -10, dist: 1060, giro: 116, altura: 15 } },
  { hora: 18.6, rota: 7, brilho: 1, vista: { x: -330, y: 110, z: 260, dist: 1500, giro: 36, altura: 19 } },
];

/** o azul do logo é a cor da noite, e o laranja, a das luzes */
const NOITE = {
  alto: "#0b0152", horizonte: "#2415ac", parede: "#3527bd", telhado: "#2415a0", chao: "#160682", rua: "#2c1bb0", ponte: "#3c2cc8",
  parque: "#17107e", arvore: "#1b1690", agua: "#10026e", ferro: "#c97a12", sol: "#8d9cff",
};

/** cores da cidade em cada hora; entre uma e outra, a cena mistura. `sol`: direção (0 = norte, 90 = leste) e altura */
export const PALETA_HORAS = [
  { hora: 5.5, noite: 1, luz: 0.55, ceu: 1.1, sol: [120, 38], cores: NOITE },
  {
    hora: 7.8, noite: 0.35, luz: 1.6, ceu: 1.2, sol: [105, 9],
    cores: {
      alto: "#3f5fd0", horizonte: "#ffc48a", parede: "#ffdcb8", telhado: "#7f86c0", chao: "#c9b3b0", rua: "#e8d2c4", ponte: "#f0dac8",
      parque: "#7f9a78", arvore: "#66875f", agua: "#5c78c8", ferro: "#8a5a34", sol: "#ffb066",
    },
  },
  {
    hora: 9.4, noite: 0, luz: 3.1, ceu: 1.35, sol: [122, 24],
    cores: {
      alto: "#4f9df0", horizonte: "#fdeccf", parede: "#fff1d8", telhado: "#8ea3bf", chao: "#eadcc4", rua: "#fbf4e6", ponte: "#fff6e6",
      parque: "#a5c97a", arvore: "#6fa450", agua: "#3f92d8", ferro: "#8f5f3a", sol: "#ffe2b0",
    },
  },
  {
    hora: 13, noite: 0, luz: 3.3, ceu: 1.4, sol: [186, 44],
    cores: {
      alto: "#3b90ee", horizonte: "#e3f2fc", parede: "#fff6e6", telhado: "#8aa2be", chao: "#ebe1cf", rua: "#fdf9f0", ponte: "#fffaf0",
      parque: "#a3cc74", arvore: "#66a04a", agua: "#2f8bd6", ferro: "#8b5d3b", sol: "#fff3dc",
    },
  },
  {
    hora: 15.4, noite: 0, luz: 3.8, ceu: 1.45, sol: [222, 34],
    cores: {
      alto: "#4488e0", horizonte: "#ffe6c0", parede: "#ffebcb", telhado: "#8c99b6", chao: "#e8d6ba", rua: "#fbeed8", ponte: "#fff1dc",
      parque: "#a9c26a", arvore: "#719a48", agua: "#3a86cc", ferro: "#935e36", sol: "#ffd79a",
    },
  },
  {
    hora: 16.8, noite: 0.18, luz: 3.2, ceu: 0.95, sol: [246, 11],
    cores: {
      alto: "#4f74cf", horizonte: "#ffcb8c", parede: "#ffdcb0", telhado: "#9a93b4", chao: "#e6c7a4", rua: "#f4d3ac", ponte: "#ffdcb4",
      parque: "#a49a52", arvore: "#7c803e", agua: "#4c74c4", ferro: "#8c5226", sol: "#ffad5c",
    },
  },
  {
    hora: 17.6, noite: 0.75, luz: 0.9, ceu: 1, sol: [256, 7],
    cores: {
      alto: "#170a7a", horizonte: "#ff8b3a", parede: "#5145b8", telhado: "#30259a", chao: "#22158e", rua: "#4438ac", ponte: "#5145b8",
      parque: "#2f2a84", arvore: "#2d2a80", agua: "#241a94", ferro: "#b56c1c", sol: "#ff8a4a",
    },
  },
  { hora: 18.6, noite: 1, luz: 0.55, ceu: 1.1, sol: [210, 40], cores: NOITE },
];

const suave = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const limitar = (t: number) => Math.min(1, Math.max(0, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** o quadro no momento `p` (0 a TOMADAS.length - 1): para em cada parada e voa entre elas */
export function quadroEm(p: number) {
  const i = Math.min(TOMADAS.length - 2, Math.max(0, Math.floor(p)));
  const t = suave(limitar((p - i - 0.22) / 0.6));
  const [a, b] = [TOMADAS[i], TOMADAS[i + 1]];
  /* gira pelo lado mais curto e, no meio do voo, a câmera se afasta um pouco */
  const giro = ((((b.vista.giro - a.vista.giro + 180) % 360) + 360) % 360) - 180;
  const longe = Math.hypot(b.vista.x - a.vista.x, b.vista.z - a.vista.z);
  const voo = Math.sin(t * Math.PI);
  return {
    vista: {
      x: mix(a.vista.x, b.vista.x, t),
      y: mix(a.vista.y, b.vista.y, t),
      z: mix(a.vista.z, b.vista.z, t),
      dist: mix(a.vista.dist, b.vista.dist, t) + voo * longe * 0.28,
      giro: a.vista.giro + giro * t,
      altura: mix(a.vista.altura, b.vista.altura, t) + voo * 7,
    },
    hora: mix(a.hora, b.hora, t),
    /* na saída da abertura a rota inteira se recolhe até o hotel; depois ela só cresce */
    rota: i === 0 ? a.rota * (1 - limitar(t * 1.6)) : mix(a.rota, b.rota, t),
    brilho: mix(a.brilho, b.brilho, limitar(t * 3 - 2)),
  };
}
