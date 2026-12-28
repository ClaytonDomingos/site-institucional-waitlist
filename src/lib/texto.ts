import type { ModoTrecho } from "@/conteudo/exemplo-paris";

/* Formatadores de texto do roteiro (os mesmos jeitos de escrever do app). */

/** 12 min · 1 h 05 min */
export function duracao(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${String(m).padStart(2, "0")} min` : `${h} h`;
}

export const MODO_TRECHO: Record<ModoTrecho, string> = {
  a_pe: "a pé",
  transporte_publico: "de transporte público",
  taxi_app: "de táxi ou app",
  carro: "de carro",
  trem: "de trem",
};
