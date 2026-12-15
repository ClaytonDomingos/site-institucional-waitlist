import { useSyncExternalStore } from "react";
import { PRECOS_RESERVA, type PrecosViajante } from "@/conteudo/site";

/* ---------------------------------------------------------------------------
   Nome e preço do mensal e do anual: os que o admin configura no painel do app
   (Planos e preços), que vêm da Stripe. Chegam por GET /api/planos, uma vez por
   visita. Até a resposta chegar, sem resposta ou no modo demonstração, vale o
   PRECOS_RESERVA de conteudo/site.ts.
--------------------------------------------------------------------------- */

const API = (import.meta.env.VITE_LISTA_ESPERA_API ?? "").trim().replace(/\/+$/, "");

let precos = PRECOS_RESERVA;
let pedido = false;
const ouvintes = new Set<() => void>();

async function carregar() {
  try {
    const r = await fetch(`${API}/planos`);
    if (!r.ok) return;
    /* a API do site já conferiu nome e preço; null = não veio do app */
    const lidos = (await r.json()) as { [K in keyof PrecosViajante]?: PrecosViajante[K] | null } | null;
    precos = { mensal: lidos?.mensal ?? precos.mensal, anual: lidos?.anual ?? precos.anual };
    ouvintes.forEach((f) => f());
  } catch {
    /* fica a reserva */
  }
}

function assinar(f: () => void) {
  ouvintes.add(f);
  if (API && !pedido) {
    pedido = true;
    void carregar();
  }
  return () => {
    ouvintes.delete(f);
  };
}

export const usePrecos = (): PrecosViajante => useSyncExternalStore(assinar, () => precos, () => PRECOS_RESERVA);
