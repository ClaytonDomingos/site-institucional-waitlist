import { useSyncExternalStore } from "react";
import { EMPRESA } from "@/conteudo/site";
import { emailValido } from "@/lib/validar";

/* ---------------------------------------------------------------------------
   E-mail de contato que o site mostra: o que o admin define no painel do app
   (Configurações › Contato). Vem de GET /api/contato, uma vez por visita.
   Até a resposta chegar, sem resposta ou no modo demonstração, vale o
   EMPRESA.email de conteudo/site.ts.
--------------------------------------------------------------------------- */

const API = (import.meta.env.VITE_LISTA_ESPERA_API ?? "").trim().replace(/\/+$/, "");

let email = EMPRESA.email;
let pedido = false;
const ouvintes = new Set<() => void>();

async function carregar() {
  try {
    const r = await fetch(`${API}/contato`);
    if (!r.ok) return;
    const corpo = (await r.json()) as { email?: unknown } | null;
    if (typeof corpo?.email !== "string" || !emailValido(corpo.email)) return;
    email = corpo.email;
    ouvintes.forEach((f) => f());
  } catch {
    /* fica o endereço padrão */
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

export const useEmailContato = (): string => useSyncExternalStore(assinar, () => email, () => EMPRESA.email);
