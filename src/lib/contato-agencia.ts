import { useSyncExternalStore } from "react";
import type { PedidoContato } from "@/conteudo/contato-agencia";

/* ---------------------------------------------------------------------------
   Contato de agência: abre o formulário (um modal, em qualquer seção) e
   envia o pedido.

   O envio vai para a API do site (POST /api/contato-agencia), que confere os
   dados e repassa, de servidor para servidor, à API do app. É o app que manda
   o e-mail para o contato da empresa e guarda o pedido em Admin › Agências ›
   Leads. Nenhuma chave de e-mail passa pelo site nem pelo navegador.

   Sem VITE_LISTA_ESPERA_API (modo demonstração), o envio é simulado: serve
   para apresentar o site, não para receber pedidos.

   abrirContatoAgencia();
   await enviarContato({ nome, agencia, email, whatsapp });   // erro: Error com mensagem para a tela
--------------------------------------------------------------------------- */

const API = (import.meta.env.VITE_LISTA_ESPERA_API ?? "").trim().replace(/\/+$/, "");
const TEMPO_LIMITE_MS = 15000;

let aberto = false;
let agenciaInformada = "";
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

/** `agencia`: o nome que a pessoa já escreveu na página */
export function abrirContatoAgencia(agencia = "") {
  agenciaInformada = agencia;
  aberto = true;
  avisar();
}

export const nomeInformado = () => agenciaInformada;

export function fecharContatoAgencia() {
  aberto = false;
  avisar();
}

export function useContatoAgenciaAberto(): boolean {
  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => aberto,
    () => false,
  );
}

export async function enviarContato(pedido: PedidoContato): Promise<void> {
  if (!API) {
    await new Promise((r) => window.setTimeout(r, 700));
    return;
  }
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), TEMPO_LIMITE_MS);
  let res: Response;
  try {
    res = await fetch(`${API}/contato-agencia`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pedido), signal: ctrl.signal });
  } catch {
    throw new Error("Não conseguimos falar com o servidor. Confira sua conexão e tente de novo.");
  } finally {
    window.clearTimeout(timer);
  }
  if (res.ok) return;
  if (res.status === 429) throw new Error("Muitos pedidos seguidos deste endereço. Tente de novo em alguns minutos.");
  if (res.status === 400) {
    const corpo = (await res.json().catch(() => null)) as { erro?: string } | null;
    throw new Error(corpo?.erro ?? "Confira os dados e tente de novo.");
  }
  console.error("[contato] a API respondeu", res.status);
  throw new Error("Não conseguimos enviar o pedido agora.");
}
