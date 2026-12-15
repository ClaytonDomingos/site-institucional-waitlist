/* pnpm testar:api — testa a API da lista de espera contra um Postgres de
   verdade em memória (PGlite falando o protocolo do Postgres, pela mesma
   biblioteca postgres.js da produção): migração, inscrição, respostas do
   quiz, repetido, limpeza de fórmula, validação, limite por IP, CSV com
   senha e as regras do banco. Não precisa de nada rodando. */
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { conectar, migrar } from "../api/src/banco.js";
import { criarApp } from "../api/src/app.js";
import { CONTATO, RESPOSTAS } from "../api/src/validar.js";
import { EQUIPE_AGENCIA, VIAGENS_AGENCIA } from "../src/conteudo/contato-agencia.js";
import { COM_QUEM, INTERESSES, QUANDO, VIAGENS_MES } from "../src/conteudo/lista-espera.js";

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

await caso("as opções do quiz (site) são as que a API aceita", async () => {
  const ids = (opcoes: readonly { id: string }[]) => opcoes.map((o) => o.id).join();
  for (const [nome, site, api] of [
    ["quando", QUANDO, RESPOSTAS.quando],
    ["com_quem", COM_QUEM, RESPOSTAS.com_quem],
    ["interesses", INTERESSES, RESPOSTAS.interesses],
    ["viagens_mes", VIAGENS_MES, RESPOSTAS.viagens_mes],
  ] as const) {
    esperar(ids(site) === api.join(), `${nome}: site ${ids(site)} · API ${api.join()}`);
  }
});

const app = criarApp(sql, { admin: { usuario: "admin", senha: "segredo" }, limitePorIp: 50 });
const inscrever = (corpo: unknown, ip = "200.1.1.1") =>
  app.request("/api/lista-espera", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: typeof corpo === "string" ? corpo : JSON.stringify(corpo) });
const linhas = async (email: string) => sql`select * from lista_espera where email = ${email}`;

await caso("GET /api/saude responde 200", async () => {
  const r = await app.request("/api/saude");
  esperar(r.status === 200, `status ${r.status}`);
});

await caso("viajante válido: 204 e linha gravada, com UTM", async () => {
  const r = await inscrever({ perfil: "viajante", nome: "Marina Lopes", email: "Marina@Exemplo.com", whatsapp: "(11) 98765-4321", destino: "Lisboa", utm_source: "instagram", utm_campaign: "lancamento" });
  esperar(r.status === 204, `status ${r.status}`);
  const [l] = await linhas("marina@exemplo.com");
  esperar(!!l && l.destino === "Lisboa" && l.utm_source === "instagram" && l.agencia === null, JSON.stringify(l));
});

await caso("agência válida: 204, sem destino", async () => {
  const r = await inscrever({ perfil: "agencia", nome: "Juliana Martins", email: "juliana@rotasul.com.br", whatsapp: "(51) 99876-5432", agencia: "Rota Sul Viagens", destino: "não vale" });
  esperar(r.status === 204, `status ${r.status}`);
  const [l] = await linhas("juliana@rotasul.com.br");
  esperar(l?.agencia === "Rota Sul Viagens" && l.destino === null, JSON.stringify(l));
});

await caso("viajante com as respostas do quiz: interesses sem repetir, na ordem das opções", async () => {
  const r = await inscrever({
    perfil: "viajante",
    nome: "Paula Reis",
    email: "paula@exemplo.com",
    destino: "Roma",
    quando: "3-meses",
    com_quem: "familia",
    interesses: ["foto", "mapa", "foto"],
    viagens_mes: "31-100",
  });
  esperar(r.status === 204, `status ${r.status}`);
  const [l] = await linhas("paula@exemplo.com");
  esperar(l?.quando === "3-meses" && l.com_quem === "familia" && l.viagens_mes === null, JSON.stringify(l));
  esperar(JSON.stringify(l.interesses) === '["mapa","foto"]', `interesses ${JSON.stringify(l.interesses)}`);
});

await caso("agência com o quiz: viagens por mês gravada, respostas de viajante ignoradas", async () => {
  const r = await inscrever({
    perfil: "agencia",
    nome: "Caio Prado",
    email: "caio@viajebem.com.br",
    whatsapp: "(21) 99876-1234",
    agencia: "Viaje Bem",
    viagens_mes: "31-100",
    quando: "3-meses",
    interesses: ["mapa"],
  });
  esperar(r.status === 204, `status ${r.status}`);
  const [l] = await linhas("caio@viajebem.com.br");
  esperar(l?.viagens_mes === "31-100" && l.quando === null && l.interesses === null, JSON.stringify(l));
});

await caso("repetido (outra caixa e espaços): mesma resposta 204 e continua 1 linha", async () => {
  const r = await inscrever({ perfil: "viajante", nome: "Outra Pessoa", email: "  MARINA@exemplo.com " });
  esperar(r.status === 204, `status ${r.status}`);
  const ls = await linhas("marina@exemplo.com");
  esperar(ls.length === 1 && ls[0].nome === "Marina Lopes", `${ls.length} linha(s), nome ${ls[0]?.nome}`);
});

await caso("= + - @ no começo são tirados antes de gravar", async () => {
  const r = await inscrever({ perfil: "viajante", nome: '=HYPERLINK("x") Ana', email: "ana@exemplo.com", destino: "+Roma", utm_source: "@ig" });
  esperar(r.status === 204, `status ${r.status}`);
  const [l] = await linhas("ana@exemplo.com");
  esperar(l?.nome === 'HYPERLINK("x") Ana' && l.destino === "Roma" && l.utm_source === "ig", JSON.stringify(l));
});

for (const [nome, corpo, esperado] of [
  ["perfil inválido", { perfil: "admin", nome: "Teste", email: "t1@exemplo.com" }, 400],
  ["e-mail inválido", { perfil: "viajante", nome: "Teste", email: "sem-arroba.com" }, 400],
  ["e-mail começando com fórmula", { perfil: "viajante", nome: "Teste", email: "=cmd@exemplo.com" }, 400],
  ["nome só de símbolos", { perfil: "viajante", nome: "===", email: "t2@exemplo.com" }, 400],
  ["WhatsApp curto", { perfil: "viajante", nome: "Teste", email: "t3@exemplo.com", whatsapp: "1198" }, 400],
  ["agência sem WhatsApp", { perfil: "agencia", nome: "Teste", email: "t4@exemplo.com", agencia: "Agência X" }, 400],
  ["quando fora da lista", { perfil: "viajante", nome: "Teste", email: "t7@exemplo.com", quando: "ontem" }, 400],
  ["interesse desconhecido", { perfil: "viajante", nome: "Teste", email: "t8@exemplo.com", interesses: ["mapa", "hack"] }, 400],
  ["interesses que não são lista", { perfil: "viajante", nome: "Teste", email: "t9@exemplo.com", interesses: "mapa" }, 400],
  ["viagens por mês fora da lista", { perfil: "agencia", nome: "Teste", email: "t10@exemplo.com", whatsapp: "(11) 98765-4321", agencia: "Agência X", viagens_mes: "999" }, 400],
  ["corpo que não é JSON", "isto não é json", 400],
  ["corpo maior que 8 KB", { perfil: "viajante", nome: "x".repeat(9000), email: "t5@exemplo.com" }, 413],
] as const) {
  await caso(`recusa: ${nome} (${esperado})`, async () => {
    const r = await inscrever(corpo);
    esperar(r.status === esperado, `status ${r.status}`);
  });
}

await caso("limite por IP: a 6ª inscrição em 10 min volta 429", async () => {
  const apertado = criarApp(sql, { limitePorIp: 5 });
  const status: number[] = [];
  for (let i = 0; i < 6; i++) {
    const r = await apertado.request("/api/lista-espera", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.9, 177.10.10.10" },
      body: JSON.stringify({ perfil: "viajante", nome: "Robô Teste", email: `robo${i}@exemplo.com` }),
    });
    status.push(r.status);
  }
  esperar(status.join() === "204,204,204,204,204,429", status.join());
});

await caso("CSV sem senha: 401 pedindo login", async () => {
  const r = await app.request("/api/lista-espera.csv");
  esperar(r.status === 401 && (r.headers.get("www-authenticate") ?? "").startsWith("Basic"), `status ${r.status}`);
});

await caso("CSV com senha: separado por ;, com BOM, sem fórmula", async () => {
  const r = await app.request("/api/lista-espera.csv", { headers: { authorization: `Basic ${btoa("admin:segredo")}` } });
  esperar(r.status === 200 && (r.headers.get("content-type") ?? "").includes("text/csv"), `status ${r.status}`);
  /* o BOM está nos bytes (o .text() do fetch o remove ao decodificar) */
  const bytes = new Uint8Array(await r.arrayBuffer());
  esperar(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf, "sem BOM");
  const texto = new TextDecoder().decode(bytes);
  esperar(texto.startsWith("criado_em;perfil;nome;email;whatsapp;agencia;destino;quando;com_quem;interesses;viagens_mes;utm_source"), texto.slice(0, 120));
  const corpo = texto.split("\r\n").slice(1).filter(Boolean);
  esperar(corpo.length === 10, `${corpo.length} linhas`);
  esperar(corpo.every((l) => l.split(";").every((cel) => !/^[=+\-@]/.test(cel))), "célula começando com fórmula");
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

await caso("planos: nome e preço vêm do painel do app, numa leitura só com o e-mail; falha responde null", async () => {
  let leituras = 0;
  const config = (planos: unknown) =>
    (async () => {
      leituras++;
      return Response.json({ emailContato: "comercial@exemplo.com", planos });
    }) as unknown as typeof fetch;
  const ler = async (a: typeof app) => JSON.stringify(await (await a.request("/api/planos")).json());
  const com = (buscar: typeof fetch) => criarApp(sql, { limitePorIp: 5, appApi: "https://app.exemplo.com", buscar });
  const a = com(
    config([
      { id: "b2c-gratis", nome: "Grátis", preco: 0 },
      { id: "b2c-mensal", nome: "Premium mensal", preco: 45, precoRef: "price_1" },
      { id: "b2c-anual", nome: "Premium anual", preco: 199.9 },
    ]),
  );
  await a.request("/api/contato");
  const lido = await ler(a);
  esperar(lido === '{"mensal":{"nome":"Premium mensal","preco":45},"anual":{"nome":"Premium anual","preco":199.9}}' && leituras === 1, `${lido} em ${leituras} leituras`);
  const parcial = await ler(com(config([{ id: "b2c-mensal", nome: "Premium mensal", preco: "45" }, null])));
  esperar(parcial === '{"mensal":null,"anual":null}', parcial);
  esperar((await ler(app)) === '{"mensal":null,"anual":null}', "sem APP_API_URL");
});

await sql.end();
await servidor.stop();
await db.close();
console.log(falhas ? `\n${falhas} falha(s)` : "\ntudo certo");
process.exit(falhas ? 1 : 0);
