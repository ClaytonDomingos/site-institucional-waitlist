import type { Estilo, Grupo } from "@/conteudo/viagem";
import { VERIFICADAS, type Cidade } from "@/lib/cidades";

/* ---------------------------------------------------------------------------
   As respostas da página de anúncio: guardadas na aba (voltar e recarregar não
   perdem nada) e levadas ao cadastro do app pelo endereço. Quem lê do outro
   lado é src/lib/viagemDoSite.ts do app: mudou um nome aqui, mude lá.
--------------------------------------------------------------------------- */

export interface Respostas {
  cidade: Cidade | null;
  /** "AAAA-MM-DD"; vazias = decide depois */
  ida: string;
  volta: string;
  grupo: Grupo | null;
  estilos: Estilo[];
}

export const VAZIA: Respostas = { cidade: null, ida: "", volta: "", grupo: null, estilos: [] };

/** o limite de um roteiro no app */
export const MAX_DIAS = 30;

/* ---- datas ---- */

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const deIso = (s: string) => new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
export const somarDias = (s: string, n: number) => {
  const d = deIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const hoje = () => iso(new Date());
export const dias = (ida: string, volta: string) => Math.round((deIso(volta).getTime() - deIso(ida).getTime()) / 86_400_000) + 1;
export const textoDias = (n: number) => (n === 1 ? "1 dia" : `${n} dias`);

const MES_CURTO = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
/** "12 jan" */
export const diaMes = (s: string) => `${Number(s.slice(8, 10))} ${MES_CURTO[Number(s.slice(5, 7)) - 1]}`;

/** "12 a 18 jan"; "28 jan a 3 fev" */
export const periodo = (ida: string, volta: string) => (ida.slice(0, 7) === volta.slice(0, 7) ? `${Number(ida.slice(8, 10))} a ${diaMes(volta)}` : `${diaMes(ida)} a ${diaMes(volta)}`);

/* ---- guardar na aba ---- */

const CHAVE = "viagem-respostas";

export function guardar(r: Respostas) {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(r));
  } catch {
    /* aba anônima sem espaço: segue só na memória */
  }
}

export function lerGuardadas(): Respostas {
  try {
    const r = { ...VAZIA, ...(JSON.parse(sessionStorage.getItem(CHAVE) ?? "{}") as Partial<Respostas>) };
    return r.ida && r.ida < hoje() ? { ...r, ida: "", volta: "" } : r;
  } catch {
    return VAZIA;
  }
}

/** Anúncio de uma cidade só: /lp?destino=paris já abre com ela escolhida. */
export const cidadeDoAnuncio = (busca = window.location.search) => VERIFICADAS.find((c) => c.id === new URLSearchParams(busca).get("destino")) ?? null;

/* ---- ida para o cadastro ---- */

/** marcas da campanha: seguem junto para o app */
const DA_CAMPANHA = /^(utm_[a-z_]+|fbclid|gclid|gbraid|wbraid|ttclid)$/;

/** O endereço do cadastro (ou do login, para quem já tem conta) com as respostas dentro. */
export function comRespostas(url: string, r: Respostas, busca = window.location.search): string {
  const p = new URLSearchParams();
  const c = r.cidade;
  if (c) {
    p.set("viagem", "1");
    p.set("cidade", c.nome);
    if (c.id) p.set("destino", c.id);
    else if (c.osmRef) {
      p.set("osm", c.osmRef);
      if (c.regiao) p.set("regiao", c.regiao);
      p.set("pais", c.codigoPais);
      p.set("lat", String(c.lat));
      p.set("lng", String(c.lng));
    }
    if (r.ida && r.volta) {
      p.set("ida", r.ida);
      p.set("volta", r.volta);
    }
    if (r.grupo) p.set("quem", r.grupo);
    if (r.estilos.length) p.set("estilos", r.estilos.join(","));
  }
  for (const [k, v] of new URLSearchParams(busca)) if (DA_CAMPANHA.test(k)) p.set(k, v.slice(0, 300));
  const q = p.toString();
  return q ? `${url}?${q}` : url;
}
