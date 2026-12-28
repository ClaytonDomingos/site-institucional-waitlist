import dados from "@/conteudo/cidades.json";
import { DESTINOS } from "@/conteudo/site";
import { norm } from "@/lib/format";

/* ---------------------------------------------------------------------------
   Busca de cidade da página de anúncio, sem custo por consulta:
   1. os destinos verificados e os mais procurados, na hora, da própria página
      (conteudo/cidades.json, com os nomes em português);
   2. o resto do mundo por GET /api/cidades, do OpenStreetMap.
--------------------------------------------------------------------------- */

export interface Cidade {
  /** destino verificado do app (id de DESTINOS); sem ele, vale o osmRef */
  id?: string;
  osmRef?: string;
  nome: string;
  regiao: string;
  pais: string;
  codigoPais: string;
  lat: number;
  lng: number;
}

const API = (import.meta.env.VITE_LISTA_ESPERA_API ?? "").trim().replace(/\/+$/, "");
const MAX = 6;
/** letras digitadas antes de perguntar ao servidor (o mesmo mínimo da API) */
const MIN_LETRAS = 3;

export const VERIFICADAS: Cidade[] = DESTINOS.map((d) => {
  const [lat, lng] = (dados.curadoria as unknown as Record<string, [number, number]>)[d.id];
  return { id: d.id, nome: d.nome, regiao: "", pais: d.pais, codigoPais: "", lat, lng };
});
const CONHECIDAS: Cidade[] = [...VERIFICADAS, ...dados.populares];

/** id da foto da cidade no Unsplash (o da capa do destino); só as verificadas têm */
export const fotoDe = (c: Cidade | null) => /photo-([\w-]+)/.exec(DESTINOS.find((d) => d.id === c?.id)?.capa ?? "")?.[1];
export const localDe = (c: Cidade) => [c.regiao, c.pais].filter(Boolean).join(", ");

/** mesma cidade, com outro nome ou vinda de outra fonte: a menos de uns 15 km */
const perto = (a: Cidade, b: Cidade) => Math.abs(a.lat - b.lat) < 0.13 && Math.abs(a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180) < 0.13;

/** As que já estão na página: primeiro as que começam com o texto, depois as que têm uma palavra que começa com ele. */
export function buscarAqui(termo: string): Cidade[] {
  const t = norm(termo.trim());
  if (!t) return [];
  const comeca = CONHECIDAS.filter((c) => norm(c.nome).startsWith(t));
  const palavra = CONHECIDAS.filter((c) => !comeca.includes(c) && norm(`${c.nome} ${c.pais}`).split(/[\s,-]+/).some((p) => p.startsWith(t)));
  return [...comeca, ...palavra].slice(0, MAX);
}

export const precisaDoServidor = (termo: string, aqui: Cidade[]) => !!API && termo.trim().length >= MIN_LETRAS && aqui.length < MAX;

export async function buscarNoMundo(termo: string, signal: AbortSignal): Promise<Cidade[]> {
  const r = await fetch(`${API}/cidades?${new URLSearchParams({ q: termo.trim() })}`, { signal });
  if (!r.ok) throw new Error(String(r.status));
  return ((await r.json()) as { cidades?: Cidade[] }).cidades ?? [];
}

/** Junta as duas listas; a cidade que já está na página não se repete com o nome em outra língua. */
export function juntar(aqui: Cidade[], mundo: Cidade[]): Cidade[] {
  const lista = [...aqui];
  /* quem chega pelo anúncio está no Brasil: Londrina antes de Londa, na Itália */
  const doBrasil = (c: Cidade) => Number(c.codigoPais === "BR");
  for (const c of [...mundo].sort((a, b) => doBrasil(b) - doBrasil(a))) {
    const conhecida = CONHECIDAS.find((k) => k.osmRef === c.osmRef || (k.id && perto(k, c))) ?? c;
    if (!lista.some((k) => k === conhecida || (k.osmRef && k.osmRef === conhecida.osmRef))) lista.push(conhecida);
  }
  return lista.slice(0, MAX);
}
