import url from "@/assets/maquete/paris.bin?url";

/** o que scripts/gerar-maquete.mjs grava: cada linha é uma lista de diferenças, em meio metro */
export interface CidadeMaquete {
  /** altura, altura da base, contorno e furos */
  predios: Array<[number, number, ...number[][]]>;
  agua: number[][][];
  /** 1 = bosque, contorno e furos */
  parques: Array<[number, number[], ...number[][]]>;
  /** largura, 1 = ponte, linha */
  ruas: Array<[number, number, number[]]>;
  /** um trecho por parada, e o último de volta ao hotel */
  rota: number[][];
  paradas: Array<{ nome: string; p: [number, number] }>;
  /** o meio do rio, por onde o barco passa (em metros) */
  sena: Array<[number, number]>;
}

/** o arquivo vai comprimido (gzip) e é aberto pelo próprio navegador */
export async function carregarCidade(): Promise<CidadeMaquete> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error("maquete indisponível");
  return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).json();
}
