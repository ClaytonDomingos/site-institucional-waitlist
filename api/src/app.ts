import { Hono, type Context } from "hono";
import { basicAuth } from "hono/basic-auth";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";
import { secureHeaders } from "hono/secure-headers";
import { serveStatic } from "@hono/node-server/serve-static";
import type { Banco } from "./banco.js";
import { criarBuscaDeCidades } from "./cidades.js";
import { validarContato, type Contato } from "./validar.js";

/* ---------------------------------------------------------------------------
   O servidor do site: a API do site e, se houver o site compilado
   (dist/), o próprio site, no mesmo endereço. Assim não precisa de CORS.

   GET  /api/saude              o Railway usa para saber se subiu (testa o banco)
   GET  /api/lista-espera.csv   quem se inscreveu na lista de espera antes do
                                lançamento (encerrada, não recebe mais ninguém);
                                pede usuário e senha (ADMIN_USUARIO / ADMIN_SENHA)
   GET  /lista-de-espera        os links antigos da lista vão para o cadastro do app
   POST /api/contato-agencia    "Falar com a gente" das agências: confere o
                                pedido e repassa à API do app (APP_API_URL),
                                que manda o e-mail e guarda o lead. O site não
                                guarda o pedido nem conhece chave de e-mail.
   GET  /api/contato            o e-mail de contato definido no painel do app
                                (null se a API do app não responder)
   GET  /api/planos             nome e preço dos planos do viajante e roteiros
                                grátis do cadastro, os do painel do app (null se
                                a API do app não responder)
   GET  /api/cidades?q=         cidades do mundo pelo nome, para a página de anúncio
                                (OpenStreetMap, sem custo; ver cidades.ts)
   GET  /login, /r/:token…      os endereços do app quando ele ficava neste domínio
                                (CAMINHOS_DO_APP) vão para o mesmo caminho no app
   GET  /lp                 a página de anúncio (dist/lp.html)
   GET  /*                      o site (dist/)
--------------------------------------------------------------------------- */

export interface Config {
  /** usuário e senha do CSV; sem eles, a rota não existe */
  admin?: { usuario: string; senha: string };
  /** pedidos de contato aceitos por IP a cada 10 minutos (no máximo CONTATOS_POR_IP) */
  limitePorIp: number;
  /** pasta do site já compilado; sem ela, só a API */
  pastaSite?: string;
  /** endereço da API do app (ex.: https://api.exemplo.com); sem ele, o contato de agência responde 503 */
  appApi?: string;
  /** como o servidor se apresenta ao OpenStreetMap na busca de cidades */
  agente?: string;
  /** troca o fetch nos testes */
  buscar?: typeof fetch;
}

/** teto de pedidos de contato por IP a cada 10 minutos (o formulário manda e-mail) */
const CONTATOS_POR_IP = 5;
const APP = "https://app.sejaseuguia.com";
/** para onde vão os links antigos da lista de espera (anúncios, bio do Instagram) */
const CADASTRO_DO_APP = `${APP}/cadastro`;
/** O app ficava neste domínio: roteiro enviado ao cliente (/r/:token), convite, nova senha, favoritos */
const CAMINHOS_DO_APP = ["admin", "agencia", "app", "cadastro", "convite", "esqueci-senha", "inicio", "login", "nova-senha", "privacidade", "r", "termos"];
const TEMPO_APP_MS = 10_000;
/** por quanto tempo vale o que foi lido do app (e-mail e preços); leitura que falhou é repetida antes */
const CONFIG_VALE_MS = 5 * 60 * 1000;
const CONFIG_FALHOU_MS = 30 * 1000;
const ERRO_CONTATO = "Não conseguimos enviar o pedido agora. Tente de novo em alguns minutos.";

/** buscas de cidade por IP a cada 10 minutos (a página pesquisa enquanto a pessoa digita) */
const CIDADES_POR_IP = 120;

const DEZ_MINUTOS = 10 * 60 * 1000;

/** Limite em memória, por processo. Basta para segurar robô num formulário. */
function criarLimite(maximo: number) {
  const vistos = new Map<string, number[]>();
  return (chave: string): boolean => {
    const agora = Date.now();
    const recentes = (vistos.get(chave) ?? []).filter((t) => agora - t < DEZ_MINUTOS);
    const permitido = recentes.length < maximo;
    if (permitido) recentes.push(agora);
    vistos.set(chave, recentes);
    if (vistos.size > 5000) for (const [k, ts] of vistos) if (!ts.some((t) => agora - t < DEZ_MINUTOS)) vistos.delete(k);
    return permitido;
  };
}

/** IP de quem chamou. Atrás do proxy do Railway, o último X-Forwarded-For é o que o proxy viu (esse o cliente não forja). */
function ipDe(c: Context): string {
  return c.req.header("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
}

/** célula do CSV: separado por ; (o Excel em português usa ;), entre aspas quando precisa, e nada começa como fórmula */
function celula(valor: unknown): string {
  let t = valor == null ? "" : String(valor);
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
  return /[;"\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

const COLUNAS = [
  "criado_em",
  "perfil",
  "nome",
  "email",
  "whatsapp",
  "agencia",
  "destino",
  "quando",
  "com_quem",
  "interesses",
  "viagens_mes",
  "utm_source",
  "utm_medium",
  "utm_campaign",
] as const;

interface PlanoDoApp {
  nome: string;
  preco: number;
}

interface PlanosDoSite {
  mensal: PlanoDoApp | null;
  anual: PlanoDoApp | null;
  avulso: PlanoDoApp | null;
  roteirosGratis: number | null;
}

/** o plano `id` na configuração pública do app; null se não está à venda ou veio sem preço */
function planoDoApp(planos: unknown, id: string): PlanoDoApp | null {
  const p = (Array.isArray(planos) ? planos : []).find((x: { id?: unknown } | null) => x?.id === id) as { nome?: unknown; preco?: unknown } | undefined;
  if (typeof p?.nome !== "string" || !p.nome.trim() || typeof p.preco !== "number" || !(p.preco > 0)) return null;
  return { nome: p.nome.trim(), preco: p.preco };
}

export function criarApp(sql: Banco, cfg: Config) {
  const app = new Hono();
  const limiteContato = criarLimite(Math.min(CONTATOS_POR_IP, cfg.limitePorIp));
  const limiteCidades = criarLimite(CIDADES_POR_IP);
  const buscar = cfg.buscar ?? fetch;
  const cidadesPorNome = criarBuscaDeCidades(buscar, cfg.agente ?? "trip-planner-site/1.0");
  const leadsDoApp = cfg.appApi ? `${cfg.appApi.replace(/\/+$/, "")}/api/v1/publico/leads` : undefined;

  /** Repassa o pedido à API do app, de servidor para servidor. Nos logs vai só o status, nunca os dados de quem pediu. */
  async function repassar(contato: Contato): Promise<number> {
    if (!leadsDoApp) return 503;
    try {
      const r = await buscar(leadsDoApp, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(contato), signal: AbortSignal.timeout(TEMPO_APP_MS) });
      return r.status;
    } catch (erro) {
      console.error("[api] contato: a API do app não respondeu", erro instanceof Error ? erro.name : "");
      return 502;
    }
  }

  /** O que o admin define no painel do app (e-mail e preços), guardado em memória. Falhou: segue o último conhecido. */
  let emailContato: string | null = null;
  let planos: PlanosDoSite = { mensal: null, anual: null, avulso: null, roteirosGratis: null };
  let lerDeNovoEm = 0;
  let lendo: Promise<void> | null = null;
  async function lerConfig(): Promise<void> {
    try {
      const r = await buscar(`${cfg.appApi!.replace(/\/+$/, "")}/api/v1/publico/config`, { signal: AbortSignal.timeout(TEMPO_APP_MS) });
      const corpo = r.ok ? ((await r.json()) as { emailContato?: unknown; planos?: unknown; creditosGratisCadastro?: unknown } | null) : null;
      if (typeof corpo?.emailContato !== "string" || !corpo.emailContato) throw new Error(`status ${r.status}`);
      emailContato = corpo.emailContato;
      const gratis = corpo.creditosGratisCadastro;
      planos = {
        mensal: planoDoApp(corpo.planos, "b2c-mensal"),
        anual: planoDoApp(corpo.planos, "b2c-anual"),
        avulso: planoDoApp(corpo.planos, "b2c-avulso"),
        roteirosGratis: typeof gratis === "number" && Number.isInteger(gratis) && gratis > 0 ? gratis : null,
      };
      lerDeNovoEm = Date.now() + CONFIG_VALE_MS;
    } catch (erro) {
      console.error("[api] configuração não lida do app:", erro instanceof Error ? erro.message : "");
      lerDeNovoEm = Date.now() + CONFIG_FALHOU_MS;
    }
  }
  async function atualizarConfig(): Promise<void> {
    if (!cfg.appApi || Date.now() < lerDeNovoEm) return;
    lendo ??= lerConfig().finally(() => (lendo = null));
    await lendo;
  }

  app.use("*", secureHeaders());

  app.get("/api/saude", async (c) => {
    await sql`select 1`;
    return c.json({ ok: true });
  });

  app.post("/api/contato-agencia", bodyLimit({ maxSize: 8 * 1024, onError: (c) => c.json({ erro: "Pedido grande demais." }, 413) }), async (c) => {
    if (!limiteContato(ipDe(c))) return c.json({ erro: "Muitos pedidos seguidos deste endereço. Tente de novo em alguns minutos." }, 429);
    const v = validarContato(await c.req.json().catch(() => null));
    if (!v.ok) return c.json({ erro: v.erro }, 400);
    /* robô: mesma resposta de quem deu certo, e nada é enviado */
    if (v.robo) return c.body(null, 204);
    const status = await repassar(v.contato);
    if (status >= 200 && status < 300) return c.body(null, 204);
    if (status === 429) return c.json({ erro: "Muitos pedidos agora. Tente de novo em alguns minutos." }, 429);
    console.error("[api] contato: a API do app respondeu", status);
    return c.json({ erro: ERRO_CONTATO }, status === 503 ? 503 : 502);
  });

  app.get("/api/contato", async (c) => {
    await atualizarConfig();
    c.header("Cache-Control", "no-cache");
    return c.json({ email: emailContato });
  });

  app.get("/api/planos", async (c) => {
    await atualizarConfig();
    c.header("Cache-Control", "no-cache");
    return c.json(planos);
  });

  app.get("/api/cidades", async (c) => {
    const q = (c.req.query("q") ?? "").trim();
    if (q.length < 3 || q.length > 60) return c.json({ cidades: [] });
    if (!limiteCidades(ipDe(c))) return c.json({ erro: "Muitas buscas seguidas. Tente de novo em alguns minutos." }, 429);
    try {
      const cidades = await cidadesPorNome(q);
      c.header("Cache-Control", "public, max-age=3600");
      return c.json({ cidades });
    } catch (erro) {
      console.error("[api] busca de cidades:", erro instanceof Error ? erro.message : "");
      return c.json({ erro: "A busca de cidades não respondeu. Tente de novo." }, 503);
    }
  });

  if (cfg.admin) {
    app.get("/api/lista-espera.csv", basicAuth({ username: cfg.admin.usuario, password: cfg.admin.senha, realm: "Lista de espera" }), async (c) => {
      const linhas = await sql`
        select to_char(criado_em at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI') as criado_em,
               perfil, nome, email, whatsapp, agencia, destino,
               quando, com_quem, array_to_string(interesses, ', ') as interesses, viagens_mes,
               utm_source, utm_medium, utm_campaign
        from lista_espera
        order by id`;
      const csv = [COLUNAS.join(";"), ...linhas.map((l) => COLUNAS.map((k) => celula(l[k])).join(";"))].join("\r\n");
      /* o BOM faz o Excel abrir os acentos certo */
      return c.body(`﻿${csv}\r\n`, 200, {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="lista-de-espera-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      });
    });
  }

  app.get("/lista-de-espera/*", (c) => c.redirect(CADASTRO_DO_APP, 302));

  /* "/x/*" também atende "/x"; o caminho e a busca (o token vem neles) seguem como vieram */
  for (const caminho of CAMINHOS_DO_APP)
    app.get(`/${caminho}/*`, (c) => {
      const { pathname, search } = new URL(c.req.url);
      return c.redirect(`${APP}${pathname}${search}`, 302);
    });

  app.all("/api/*", (c) => c.json({ erro: "Rota não encontrada." }, 404));

  if (cfg.pastaSite) {
    /* arquivos de dist/assets têm hash no nome: podem ficar em cache para sempre; o resto, não */
    const cache = (_arquivo: string, c: Context) => c.header("Cache-Control", c.req.path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache");
    app.get("/lp/", (c) => c.redirect(`/lp${new URL(c.req.url).search}`, 301));
    app.get("/lp", serveStatic({ path: `${cfg.pastaSite}/lp.html`, onFound: cache }));
    app.use("/*", serveStatic({ root: cfg.pastaSite, onFound: cache }));
    app.get("*", serveStatic({ path: `${cfg.pastaSite}/index.html`, onFound: cache }));
  }

  app.onError((erro, c) => {
    if (erro instanceof HTTPException) return erro.getResponse();
    console.error("[api]", erro);
    return c.json({ erro: "Erro interno. Tente de novo em alguns minutos." }, 500);
  });
  return app;
}
