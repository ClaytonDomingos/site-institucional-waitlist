/* pnpm testar:api — testa a API do site contra um Postgres de verdade em
   memória (PGlite falando o protocolo do Postgres, pela mesma biblioteca
   postgres.js da produção): migração, CSV da lista de espera encerrada,
   regras do banco, contato de agência, e-mail e preços vindos do app.
   Não precisa de nada rodando. */
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { conectar, migrar } from "../api/src/banco.js";
import { criarApp } from "../api/src/app.js";
import { CONTATO } from "../api/src/validar.js";
import { EQUIPE_AGENCIA, VIAGENS_AGENCIA } from "../src/conteudo/contato-agencia.js";

const PORTA = 54329;
const db = await PGlite.create();
const servidor = new PGLiteSocketServer({ db, port: PORTA, host: "127.0.0.1" });
await servidor.start();
const sql = conectar(`postgres://postgres:postgres@127.0.0.1:${PORTA}/postgres`, 1);

let falhas = 0;
async function caso(nome: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log("ok  ", nome);
  } catch (e) {
    falhas++;
    console.log("FALHOU", nome, "\n     ", e instanceof Error ? e.message : e);
  }
}
function esperar(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

await caso("migração roda e é idempotente", async () => {
  await migrar(sql);
  const arquivos = await migrar(sql);
  esperar(arquivos.join() === "001_lista_espera.sql,002_quiz.sql", `migrações: ${arquivos}`);
});

const app = criarApp(sql, { admin: { usuario: "admin", senha: "segredo" }, limitePorIp: 50 });

await caso("GET /api/saude responde 200", async () => {
  const r = await app.request("/api/saude");
  esperar(r.status === 200, `status ${r.status}`);
});

await caso("a lista de espera está encerrada: não inscreve, e os links antigos vão para o cadastro", async () => {
  const r = await app.request("/api/lista-espera", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ perfil: "viajante", nome: "Marina Lopes", email: "marina@exemplo.com" }) });
  esperar(r.status === 404, `status ${r.status}`);
  for (const link of ["/lista-de-espera", "/lista-de-espera/", "/lista-de-espera?utm_source=instagram"]) {
    const l = await app.request(link);
    esperar(l.status === 302 && l.headers.get("location") === "https://app.sejaseuguia.com/cadastro", `${link}: ${l.status} ${l.headers.get("location")}`);
  }
});

await caso("os endereços antigos do app vão para o mesmo caminho no app, com o token", async () => {
  for (const link of ["/login", "/cadastro?viagem=1&cidade=S%C3%A3o%20Paulo", "/cadastro/agencia", "/r/abc-123", "/r/abc-123/imprimir", "/convite/abc", "/nova-senha?token=a%2Bb%3D", "/app", "/app/roteiros/9", "/agencia/clientes", "/admin", "/termos"]) {
    const l = await app.request(link);
    esperar(l.status === 302 && l.headers.get("location") === `https://app.sejaseuguia.com${link}`, `${link}: ${l.status} ${l.headers.get("location")}`);
  }
  for (const link of ["/", "/lp", "/roma", "/agencias", "/apple-touch-icon.png", "/api/saude"]) {
    const l = await app.request(link);
    esperar(!l.headers.get("location"), `${link} foi para ${l.headers.get("location")}`);
  }
});

/* quem se inscreveu antes do lançamento continua no banco e no CSV */
await sql`insert into lista_espera (perfil, nome, email, destino, quando, com_quem, interesses) values
  ('viajante', 'Paula Reis', 'paula@exemplo.com', 'Roma', '3-meses', 'familia', ${sql.array(["mapa", "foto"])}),
  ('viajante', 'Ana; Bia', 'ana@exemplo.com', null, null, null, null)`;

await caso("CSV sem senha: 401 pedindo login", async () => {
  const r = await app.request("/api/lista-espera.csv");
  esperar(r.status === 401 && (r.headers.get("www-authenticate") ?? "").startsWith("Basic"), `status ${r.status}`);
});

await caso("CSV com senha: separado por ;, com BOM", async () => {
  const r = await app.request("/api/lista-espera.csv", { headers: { authorization: `Basic ${btoa("admin:segredo")}` } });
  esperar(r.status === 200 && (r.headers.get("content-type") ?? "").includes("text/csv"), `status ${r.status}`);
  /* o BOM está nos bytes (o .text() do fetch o remove ao decodificar) */
  const bytes = new Uint8Array(await r.arrayBuffer());
  esperar(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf, "sem BOM");
  const texto = new TextDecoder().decode(bytes);
  esperar(texto.startsWith("criado_em;perfil;nome;email;whatsapp;agencia;destino;quando;com_quem;interesses;viagens_mes;utm_source"), texto.slice(0, 120));
  const corpo = texto.split("\r\n").slice(1).filter(Boolean);
  esperar(corpo.length === 2 && corpo[1].includes('"Ana; Bia"'), corpo.join(" | "));
  const paula = corpo.find((l) => l.includes("paula@exemplo.com")) ?? "";
  esperar(paula.includes(";3-meses;familia;mapa, foto;;"), paula);
});

await caso("CSV desligado sem ADMIN_SENHA: 404", async () => {
  const r = await criarApp(sql, { limitePorIp: 5 }).request("/api/lista-espera.csv");
  esperar(r.status === 404, `status ${r.status}`);
});

await caso("rota desconhecida em /api: 404 em JSON", async () => {
  const r = await app.request("/api/nada");
  esperar(r.status === 404 && (await r.json()).erro === "Rota não encontrada.", `status ${r.status}`);
});

await caso("o banco recusa fórmula e e-mail com maiúscula mesmo gravando direto", async () => {
  for (const [nome, email] of [
    ["=1+1", "t6@exemplo.com"],
    ["Teste", "Maiuscula@exemplo.com"],
  ]) {
    const erro = await sql`insert into lista_espera (perfil, nome, email) values ('viajante', ${nome}, ${email})`.then(
      () => null,
      (e: { code?: string }) => e.code,
    );
    esperar(erro === "23514", `${nome} / ${email}: ${erro}`);
  }
});

await caso("o banco recusa resposta do quiz fora da lista mesmo gravando direto", async () => {
  const tentativas = [
    sql`insert into lista_espera (perfil, nome, email, quando) values ('viajante', 'Teste', 't11@exemplo.com', 'ontem')`,
    sql`insert into lista_espera (perfil, nome, email, interesses) values ('viajante', 'Teste', 't12@exemplo.com', ${sql.array(["mapa", "hack"])})`,
    sql`insert into lista_espera (perfil, nome, email, interesses) values ('viajante', 'Teste', 't13@exemplo.com', '{}')`,
  ];
  for (const [i, t] of tentativas.entries()) {
    const erro = await t.then(
      () => null,
      (e: { code?: string }) => e.code,
    );
    esperar(erro === "23514", `tentativa ${i + 1}: ${erro}`);
  }
});

/* ----------------------------- contato de agência ----------------------------- */

/** a API do app de mentira: guarda o que recebeu e responde o status pedido */
const recebidos: Array<{ url: string; corpo: Record<string, unknown> }> = [];
let statusDoApp = 200;
const buscar = (async (url: string | URL | Request, init?: RequestInit) => {
  if (statusDoApp === 0) throw new TypeError("fetch failed");
  recebidos.push({ url: String(url), corpo: JSON.parse(String(init?.body)) });
  return new Response(JSON.stringify({ ok: true }), { status: statusDoApp });
}) as typeof fetch;
const comApp = criarApp(sql, { limitePorIp: 50, appApi: "https://app.exemplo.com/", buscar });
const contatar = (corpo: unknown, ip = "201.1.1.1", a = comApp) =>
  a.request("/api/contato-agencia", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: typeof corpo === "string" ? corpo : JSON.stringify(corpo) });
const PEDIDO = { nome: "Marina Souza", agencia: "Rota Sul Viagens", email: "Marina@RotaSul.com.br", whatsapp: "(51) 99876-5432", cidade: "Gramado/RS", equipe: "2-5", viagensMes: "100+", mensagem: "Vendemos Serra Gaúcha." };

await caso("as opções do contato (site) são as que a API aceita", async () => {
  const ids = (opcoes: readonly { id: string }[]) => opcoes.map((o) => o.id).join();
  esperar(ids(EQUIPE_AGENCIA) === CONTATO.equipe.join(), `equipe: ${ids(EQUIPE_AGENCIA)}`);
  esperar(ids(VIAGENS_AGENCIA) === CONTATO.viagensMes.join(), `viagensMes: ${ids(VIAGENS_AGENCIA)}`);
});

await caso("contato: 204 e o pedido vai para a API do app com origem site", async () => {
  const r = await contatar({ ...PEDIDO, campoEstranho: "x" });
  esperar(r.status === 204, `status ${r.status}`);
  esperar(recebidos.length === 1, `${recebidos.length} repasses`);
  const { url, corpo } = recebidos[0];
  esperar(url === "https://app.exemplo.com/api/v1/publico/leads", url);
  esperar(corpo.origem === "site" && corpo.email === "marina@rotasul.com.br" && corpo.equipe === "2-5" && corpo.viagensMes === "100+", JSON.stringify(corpo));
  esperar(!("campoEstranho" in corpo) && !("website" in corpo), `campos a mais: ${Object.keys(corpo)}`);
});

await caso("contato: campo escondido preenchido (robô) responde 204 e não repassa", async () => {
  const antes = recebidos.length;
  const r = await contatar({ ...PEDIDO, website: "http://spam.example" }, "201.1.1.2");
  esperar(r.status === 204 && recebidos.length === antes, `status ${r.status}, repasses ${recebidos.length - antes}`);
});

await caso("contato: dados inválidos respondem 400 e não repassam", async () => {
  const antes = recebidos.length;
  for (const [i, corpo] of [
    "isso não é json",
    { ...PEDIDO, nome: "" },
    { ...PEDIDO, agencia: "" },
    { ...PEDIDO, email: "sem-arroba" },
    { ...PEDIDO, whatsapp: "123" },
    { ...PEDIDO, equipe: "muitos" },
    { ...PEDIDO, viagensMes: "mais-100" },
  ].entries()) {
    const r = await contatar(corpo, `201.1.2.${i}`);
    esperar(r.status === 400, `caso ${i}: status ${r.status}`);
  }
  esperar(recebidos.length === antes, "repassou pedido inválido");
});

await caso("contato: texto que começa como fórmula é limpo antes de repassar", async () => {
  await contatar({ ...PEDIDO, agencia: "=CMD()Agência", mensagem: "+55 teste" }, "201.1.1.3");
  const { corpo } = recebidos.at(-1)!;
  esperar(corpo.agencia === "CMD()Agência" && corpo.mensagem === "55 teste", JSON.stringify(corpo));
});

await caso("contato: a API do app falha ou não responde → 502; ocupada → 429", async () => {
  statusDoApp = 500;
  esperar((await contatar(PEDIDO, "201.1.3.1")).status === 502, "500 do app não virou 502");
  statusDoApp = 0;
  esperar((await contatar(PEDIDO, "201.1.3.2")).status === 502, "queda do app não virou 502");
  statusDoApp = 429;
  esperar((await contatar(PEDIDO, "201.1.3.3")).status === 429, "429 do app não virou 429");
  statusDoApp = 200;
});

await caso("contato: sem APP_API_URL responde 503", async () => {
  const r = await contatar(PEDIDO, "201.1.4.1", app);
  esperar(r.status === 503, `status ${r.status}`);
});

await caso("contato: limite de 5 pedidos por IP a cada 10 minutos", async () => {
  const status: number[] = [];
  for (let i = 0; i < 6; i++) status.push((await contatar(PEDIDO, "201.9.9.9")).status);
  esperar(status.join() === "204,204,204,204,204,429", status.join());
});

await caso("e-mail de contato: vem do painel do app, é guardado, e falha responde null", async () => {
  let leituras = 0;
  const config = (async (url: string | URL | Request) => {
    leituras++;
    esperar(String(url) === "https://app.exemplo.com/api/v1/publico/config", String(url));
    return Response.json({ emailContato: "comercial@exemplo.com" });
  }) as typeof fetch;
  const ler = async (a: typeof app) => ((await (await a.request("/api/contato")).json()) as { email: string | null }).email;
  const a = criarApp(sql, { limitePorIp: 5, appApi: "https://app.exemplo.com/", buscar: config });
  const lidos = [...(await Promise.all([ler(a), ler(a)])), await ler(a)];
  esperar(lidos.every((e) => e === "comercial@exemplo.com") && leituras === 1, `${lidos} em ${leituras} leituras`);
  const fora = (async () => {
    throw new TypeError("fetch failed");
  }) as typeof fetch;
  esperar((await ler(criarApp(sql, { limitePorIp: 5, appApi: "https://app.exemplo.com", buscar: fora }))) === null, "app fora do ar");
  esperar((await ler(app)) === null, "sem APP_API_URL");
});

await caso("planos: preços e roteiros grátis vêm do painel do app, numa leitura só com o e-mail; falha responde null", async () => {
  let leituras = 0;
  const config = (planos: unknown, creditosGratisCadastro?: unknown) =>
    (async () => {
      leituras++;
      return Response.json({ emailContato: "comercial@exemplo.com", planos, creditosGratisCadastro });
    }) as unknown as typeof fetch;
  const ler = async (a: typeof app) => JSON.stringify(await (await a.request("/api/planos")).json());
  const com = (buscar: typeof fetch) => criarApp(sql, { limitePorIp: 5, appApi: "https://app.exemplo.com", buscar });
  const a = com(
    config(
      [
        { id: "b2c-gratis", nome: "Grátis", preco: 0 },
        { id: "b2c-mensal", nome: "Premium mensal", preco: 45, precoRef: "price_1" },
        { id: "b2c-anual", nome: "Premium anual", preco: 199.9 },
        { id: "b2c-avulso", nome: "Avulso", preco: 9 },
      ],
      2,
    ),
  );
  await a.request("/api/contato");
  const lido = await ler(a);
  esperar(lido === '{"mensal":{"nome":"Premium mensal","preco":45},"anual":{"nome":"Premium anual","preco":199.9},"avulso":{"nome":"Avulso","preco":9},"roteirosGratis":2}' && leituras === 1, `${lido} em ${leituras} leituras`);
  const parcial = await ler(com(config([{ id: "b2c-mensal", nome: "Premium mensal", preco: "45" }, null], "3")));
  const nada = '{"mensal":null,"anual":null,"avulso":null,"roteirosGratis":null}';
  esperar(parcial === nada, parcial);
  esperar((await ler(app)) === nada, "sem APP_API_URL");
});

/* ----------------------------- busca de cidades (/lp) ----------------------------- */

const LONDRINA = { geometry: { coordinates: [-51.16, -23.31] }, properties: { osm_type: "R", osm_id: 298000, osm_value: "city", name: "Londrina", state: "Paraná", countrycode: "BR" } };
const pedir = async (a: typeof app, q: string, ip = "201.7.1.1") => {
  const r = await a.request(`/api/cidades?q=${encodeURIComponent(q)}`, { headers: { "x-forwarded-for": ip } });
  return { status: r.status, corpo: (await r.json()) as { cidades?: Array<{ osmRef: string; nome: string; pais: string }> } };
};

await caso("cidades: vem do Photon, sem o que o app não aceita, e a busca repetida não consulta de novo", async () => {
  const urls: string[] = [];
  const praia = { ...LONDRINA, properties: { ...LONDRINA.properties, osm_id: 9, osm_value: "beach" } };
  const mapa = (async (url: string | URL | Request) => (urls.push(String(url)), Response.json({ features: [LONDRINA, LONDRINA, praia, {}] }))) as typeof fetch;
  const a = criarApp(sql, { limitePorIp: 5, buscar: mapa });
  const { status, corpo } = await pedir(a, "Londrina");
  esperar(status === 200 && corpo.cidades?.length === 1 && corpo.cidades[0].osmRef === "R298000" && corpo.cidades[0].pais === "Brasil", JSON.stringify(corpo));
  await pedir(a, "  londrina ");
  esperar(urls.length === 1 && urls[0].startsWith("https://photon.komoot.io/"), urls.join());
  esperar((await pedir(a, "lo")).corpo.cidades?.length === 0 && urls.length === 1, "pesquisou com 2 letras");
  esperar(!urls.some((u) => /google/i.test(u)), "chamou o Google");
});

await caso("cidades: sem resultado no Photon tenta o Nominatim; os dois fora do ar respondem 503", async () => {
  const item = { osm_type: "relation", osm_id: 175905, addresstype: "city", name: "Nova York", lat: "40.71", lon: "-74.0", address: { country_code: "us" } };
  const mapa = (async (url: string | URL | Request) => Response.json(String(url).includes("photon") ? { features: [] } : [item])) as typeof fetch;
  const { corpo } = await pedir(criarApp(sql, { limitePorIp: 5, buscar: mapa }), "nova york");
  esperar(corpo.cidades?.[0]?.osmRef === "R175905", JSON.stringify(corpo));
  const fora = (async () => {
    throw new TypeError("fetch failed");
  }) as typeof fetch;
  esperar((await pedir(criarApp(sql, { limitePorIp: 5, buscar: fora }), "roma")).status === 503, "não respondeu 503");
});

await caso("cidades: limite por IP", async () => {
  const a = criarApp(sql, { limitePorIp: 5, buscar: (async () => Response.json({ features: [LONDRINA] })) as typeof fetch });
  let ultimo = 200;
  for (let i = 0; i < 121; i++) ultimo = (await pedir(a, "londrina", "201.7.7.7")).status;
  esperar(ultimo === 429, `status ${ultimo}`);
});

await sql.end();
await servidor.stop();
await db.close();
console.log(falhas ? `\n${falhas} falha(s)` : "\ntudo certo");
process.exit(falhas ? 1 : 0);
