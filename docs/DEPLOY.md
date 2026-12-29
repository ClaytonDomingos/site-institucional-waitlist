# Deploy, API do site e lista de espera antiga

O site e a API (Hono, `api/`) rodam num serviço só no **Railway**, com um **PostgreSQL**. Site: `https://sejaseuguia.com`. App: `https://app.sejaseuguia.com`. API do app: `https://api.sejaseuguia.com`.

## A API do site

| Rota | O que faz |
|---|---|
| `GET /api/saude` | responde `{"ok":true}` se o banco responde (healthcheck do Railway) |
| `GET /api/planos` | nome e preço do mensal, do anual e do avulso, e os roteiros grátis do cadastro, lidos do painel do app (guardados por 5 minutos). `null` se o app não responder: o site mostra o `PRECOS_RESERVA` |
| `GET /api/contato` | o e-mail de contato do painel do app. `null` se o app não responder: o site mostra o `EMPRESA.email` |
| `GET /api/cidades?q=` | cidades do mundo para a página `/lp`, do OpenStreetMap (grátis, sem chave; guardadas por 24 h). 120 buscas por IP a cada 10 minutos |
| `POST /api/contato-agencia` | "Falar com a gente" das agências: confere o pedido e repassa ao app, que manda o e-mail e guarda o lead. 5 pedidos por IP a cada 10 minutos |
| `GET /lista-de-espera` | os links antigos (anúncios, bio do Instagram) vão para o cadastro do app |
| `GET /login`, `/cadastro`, `/r/*`, `/convite/*`, `/nova-senha`, `/app/*`… | o app ficava em `sejaseuguia.com`: os links antigos vão para o mesmo caminho em `app.sejaseuguia.com` (`CAMINHOS_DO_APP` em `api/src/app.ts`; não crie página do site com esses nomes) |
| `GET /sw.js` | desliga a cópia do app que ficou no navegador de quem o usava neste domínio (`public/sw.js`; não apague) |
| `GET /api/lista-espera.csv` | quem se inscreveu na lista de espera. Pede usuário e senha (`ADMIN_USUARIO` / `ADMIN_SENHA`) |

## Lista de espera (encerrada)

O app abriu ao público e o site não inscreve mais ninguém. As inscrições antigas continuam na tabela `lista_espera` (`api/sql/`): baixe em `https://sejaseuguia.com/api/lista-espera.csv` para avisar as pessoas da abertura. O CSV é separado por `;` e abre direto no Excel. Para atender a um pedido de exclusão, apague a linha pela aba **Data** do Postgres no Railway.

## Deploy no Railway

1. **New Project → Deploy from GitHub repo** → este repositório. O `railway.json` define o build (`pnpm build`), o start (`node api/dist/index.js`) e o healthcheck (`/api/saude`).
2. No mesmo projeto: **+ New → Database → PostgreSQL**.
3. No serviço do site, aba **Variables**:
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - `ADMIN_SENHA` = uma senha forte (libera o CSV; sem ela, a rota fica desligada) e `ADMIN_USUARIO` (opcional, padrão `admin`)
   - `APP_API_URL` (opcional): o endereço da API do app, sem barra no fim. Sem a variável, no Railway vale `https://api.sejaseuguia.com`
   - `LIMITE_POR_IP` (opcional, padrão e máximo 5): pedidos de contato por IP a cada 10 minutos
4. Depois do deploy, abra `/api/planos`: tem de trazer os preços. Se vier tudo `null`, o site não está falando com o app, e o contato das agências também não chega.

## Desenvolver no computador

```bash
cp .env.example .env.local      # APP_API_URL aponta para a API do app local (3210)
pnpm db:local                   # Postgres em memória na porta 54320
pnpm dev:api                    # API na porta 8787 (lê o .env.local)
pnpm dev                        # site na 5211; o Vite repassa /api para a 8787
```

Sem `.env.local`, o `pnpm dev` roda em **modo demonstração**: preços de reserva e envio do contato simulado. Não aponte `APP_API_URL` para produção ao testar o formulário: cada envio vira um lead de verdade.

No **Git Bash**, não passe `VITE_LISTA_ESPERA_API=/api` na linha de comando: ele troca `/api` por `C:/Program Files/Git/api`. Use o `.env.local` (ou o PowerShell). O nome da variável é do tempo da lista de espera; hoje é o endereço da API do site.
