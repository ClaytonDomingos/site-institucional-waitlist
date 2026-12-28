/* ---------------------------------------------------------------------------
   Busca de cidade da página de anúncio (GET /api/cidades?q=). Só fontes abertas
   e grátis, do OpenStreetMap: o Photon e, se ele falhar ou não achar (nome em
   português, como "Nova York"), o Nominatim, com no máximo 1 consulta por
   segundo. Nada aqui chama o Google: a pesquisa paga dos lugares é do app, e só
   depois que a pessoa cria a conta.
   Os destinos mais procurados nem chegam aqui: src/conteudo/cidades.json.
--------------------------------------------------------------------------- */

export interface CidadeAchada {
  /** "R71525": é por ele que o app pesquisa a cidade */
  osmRef: string;
  nome: string;
  regiao: string;
  pais: string;
  codigoPais: string;
  lat: number;
  lng: number;
}

/** O que o app aceita como cidade (TIPOS_DE_CIDADE em infrastructure/lugares/osm.ts da API do app). */
const TIPOS = new Set(["city", "town", "village", "municipality", "hamlet", "borough", "suburb", "city_district", "district", "administrative", "county", "island"]);
const LETRA: Record<string, string> = { node: "N", way: "W", relation: "R", N: "N", W: "W", R: "R" };
const TEMPO_MS = 4_000;
const VALE_MS = 24 * 60 * 60 * 1000;
const MAX_GUARDADAS = 2_000;
const MAX_NA_FILA = 4;
const MAX_CIDADES = 6;

const nomesDePais = new Intl.DisplayNames(["pt-BR"], { type: "region" });
function nomePais(codigo: string): string {
  try {
    return nomesDePais.of(codigo) ?? codigo;
  } catch {
    return codigo;
  }
}

function cidade(tipoOsm: unknown, id: unknown, tipo: unknown, nome: unknown, regiao: unknown, codigo: unknown, lat: unknown, lng: unknown): CidadeAchada[] {
  const letra = LETRA[String(tipoOsm)];
  const [y, x] = [Number(lat), Number(lng)];
  if (!letra || !Number.isInteger(id) || !TIPOS.has(String(tipo)) || typeof nome !== "string" || !nome || typeof codigo !== "string" || !/^[a-z]{2}$/i.test(codigo) || !Number.isFinite(y) || !Number.isFinite(x)) return [];
  const pais = codigo.toUpperCase();
  return [{ osmRef: `${letra}${id as number}`, nome: nome.slice(0, 80), regiao: typeof regiao === "string" ? regiao.slice(0, 80) : "", pais: nomePais(pais), codigoPais: pais, lat: y, lng: x }];
}

/** O mapa às vezes traz a mesma cidade duas vezes (o limite e o ponto): fica a primeira. */
function semRepetir(lista: CidadeAchada[]): CidadeAchada[] {
  const vistas = new Set<string>();
  return lista.filter((c) => {
    const chave = `${c.nome}|${c.regiao}|${c.codigoPais}`.toLowerCase();
    if (vistas.has(chave)) return false;
    vistas.add(chave);
    return true;
  });
}

type Campos = Record<string, unknown>;

export function criarBuscaDeCidades(buscar: typeof fetch, agente: string) {
  const guardadas = new Map<string, { lista: CidadeAchada[]; ate: number }>();
  const andando = new Map<string, Promise<CidadeAchada[]>>();
  let fila: Promise<unknown> = Promise.resolve();
  let naFila = 0;
  let ultima = 0;

  async function json<T>(url: string): Promise<T> {
    const r = await buscar(url, { headers: { Accept: "application/json", "User-Agent": agente }, signal: AbortSignal.timeout(TEMPO_MS) });
    if (!r.ok) throw new Error(`status ${r.status}`);
    return (await r.json()) as T;
  }

  async function noPhoton(q: string): Promise<CidadeAchada[]> {
    const corpo = await json<{ features?: Array<{ geometry?: { coordinates?: unknown[] }; properties?: Campos }> }>(`https://photon.komoot.io/api/?${new URLSearchParams({ q, limit: "10", layer: "city" })}`);
    return semRepetir(
      (corpo.features ?? []).flatMap(({ geometry, properties: p = {} }) => cidade(p.osm_type, p.osm_id, p.osm_value, p.name, p.state ?? p.county, p.countrycode, geometry?.coordinates?.[1], geometry?.coordinates?.[0])),
    );
  }

  /** a política do Nominatim é 1 consulta por segundo: fila do processo, curta */
  function noNominatim(q: string): Promise<CidadeAchada[]> {
    if (naFila >= MAX_NA_FILA) return Promise.reject(new Error("fila cheia"));
    naFila++;
    const vez = fila.then(async () => {
      const espera = ultima + 1100 - Date.now();
      if (espera > 0) await new Promise((ok) => setTimeout(ok, espera));
      ultima = Date.now();
      const lista = await json<Array<Campos & { address?: Campos }>>(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q, format: "jsonv2", addressdetails: "1", limit: "8", featureType: "city", "accept-language": "pt-BR" })}`);
      return semRepetir(lista.flatMap((i) => cidade(i.osm_type, i.osm_id, i.addresstype ?? i.type, i.name, i.address?.state ?? i.address?.region, i.address?.country_code, i.lat, i.lon)));
    });
    fila = vez.catch(() => undefined);
    return vez.finally(() => naFila--);
  }

  async function procurar(q: string): Promise<CidadeAchada[]> {
    const doPhoton = await noPhoton(q).catch(() => null);
    if (doPhoton?.length) return doPhoton;
    try {
      return await noNominatim(q);
    } catch (erro) {
      if (doPhoton) return doPhoton;
      throw erro;
    }
  }

  /** Cidades com esse nome, da mais à menos provável. Dá erro se nenhuma das duas fontes responder. */
  return async function cidadesPorNome(termo: string): Promise<CidadeAchada[]> {
    const chave = termo.trim().replace(/\s+/g, " ").toLowerCase();
    const ja = guardadas.get(chave);
    if (ja && ja.ate > Date.now()) return ja.lista;
    let pedido = andando.get(chave);
    if (!pedido) {
      pedido = procurar(chave)
        .then((achadas) => {
          const lista = achadas.slice(0, MAX_CIDADES);
          if (guardadas.size >= MAX_GUARDADAS) guardadas.delete(guardadas.keys().next().value!);
          guardadas.set(chave, { lista, ate: Date.now() + VALE_MS });
          return lista;
        })
        .finally(() => andando.delete(chave));
      andando.set(chave, pedido);
    }
    return pedido;
  };
}
