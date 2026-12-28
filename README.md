# Seja Seu Guia · site institucional

Site de uma página que apresenta as funcionalidades do **Seja Seu Guia** (plataforma de roteiros de viagem com mapa, cliente: Clayton Domingos) e leva ao cadastro do app (`https://sejaseuguia.com/cadastro`). Segue o design do app do protótipo (`../clayton-ari-meu-guia`): mesmos tokens, mesmo kit de componentes, mesma fonte, tema claro e escuro.

As logos e o favicon (`public/`) são cópias dos arquivos do app: horizontal no cabeçalho, empilhada no rodapé. Para trocar o nome do site, mude `MARCA` em `src/conteudo/site.ts` e o título/meta do `index.html`.

## Como rodar

```bash
pnpm install
pnpm dev            # http://localhost:5211
pnpm build          # typecheck + build de produção (dist/, estático)
pnpm db:local       # Postgres em memória (para a API local, sem instalar nada)
pnpm dev:api        # API Hono do site em http://localhost:8787 (lê o .env.local)
pnpm start          # depois do build: o servidor de produção (site + API), como no Railway
pnpm testar:api     # testa a API contra um Postgres em memória
```

Sem configuração, o site roda em **modo demonstração** (preços de reserva e contato simulado). Em produção, uma **API Hono** (`api/`), no mesmo servidor do site, lê os preços e o e-mail do painel do app e repassa o contato das agências. Deploy e desenvolvimento em [`docs/DEPLOY.md`](docs/DEPLOY.md); variáveis em `.env.example`.

## O que tem na página

1. **Hero**: a promessa, um botão, o vídeo do app e o mapa real do roteiro de exemplo de Paris (Leaflet, o mesmo desenho do app). Embaixo, os números da curadoria.
2. **Como funciona** em 3 passos, com miniaturas das telas.
3. **Comparativo**: planejar sozinho x com o app.
4. **Ingressos** (vídeo), **modo viagem** (faixa escura) e **assistente por foto** (vídeo).
5. **O que já vem no roteiro grátis**: PDF, sem internet, link, várias cidades, ritmo e gastos.
6. **Destinos**, **Planos**, **Para agências**, **Dúvidas**, o convite final e o rodapé.

Os botões "Criar meu roteiro grátis" e "Começar grátis" levam ao cadastro do app. A **lista de espera** foi encerrada com a abertura do app: `/lista-de-espera` redireciona para o cadastro (veja `docs/DEPLOY.md`).

## Onde está cada coisa

```
src/
  conteudo/        textos e números (site.ts), opções do contato de agência (contato-agencia.ts), todas as URLs de imagem (imagens.ts), os vídeos (videos.ts),
                   roteiro de exemplo (exemplo-paris.ts)
  lib/             app.ts (irParaCadastro()), precos.ts e email-contato.ts (o que vem do painel do app), contato-agencia.ts,
                   validar.ts, texto.ts; format/hooks/store copiados do app
  components/
    ui/ charts/    o kit do app, copiado sem alteração
    secoes/        uma seção por arquivo, montadas em pages/Inicio.tsx
    ContatoAgencia.tsx  o formulário "Falar com a gente", montado em main.tsx
    MapaExemplo.tsx, MiniTelas.tsx (miniaturas das telas), VideoApp.tsx, FotoComTela.tsx, base.tsx, layout.tsx
api/               servidor Hono: a API do site (/api) e o site compilado (dist/) no mesmo endereço
  src/             app.ts (rotas), banco.ts (Postgres e migrações), validar.ts, index.ts (sobe o servidor)
  sql/             a tabela da lista de espera, já encerrada (rodam sozinhas a cada subida)
railway.json       build, start e healthcheck do Railway
scripts/           shot.mjs (capturas), testar-api.ts, db-local.mjs (Postgres em memória),
                   exportar-exemplo.ts (gera o roteiro de exemplo a partir do app)
docs/DEPLOY.md
```

## Checagens

Com `pnpm dev` rodando:

```bash
node scripts/shot.mjs 1440 900 .shots/topo.png                  # uma tela; PARTES=1 captura a página toda, tela a tela
node scripts/shot.mjs 390 844 .shots/planos.png dark planos     # celular, tema escuro, na âncora #planos
```

## Notas

- **Imagens**: Unsplash (`images.unsplash.com`), todas em `src/conteudo/imagens.ts`, validadas (HTTP 200) e conferidas. Capas de destino e fotos das atrações são as mesmas do app.
- **Textos de venda**: tudo em `src/conteudo/site.ts` (`PASSOS`, `COMPARATIVO`, `INGRESSOS`, `MODO_VIAGEM`, `ASSISTENTE`, `RECURSOS`). As regras de texto estão no `CLAUDE.md`.
- **Números e preços** (10 destinos, 157 atrações verificadas) vêm da base do app e ficam em `src/conteudo/site.ts`. Os preços (mensal, anual e avulso) e os roteiros grátis do cadastro são os do painel do app: o site lê por `GET /api/planos` (guardado por 5 minutos; precisa de `APP_API_URL`), e `PRECOS_RESERVA` em `site.ts` só aparece se o app não responder. Agência não tem preço: o plano é sob medida e o botão abre o formulário de contato, que o servidor do site repassa à API do app (`APP_API_URL`); é ela que manda o e-mail para o endereço definido em Admin › Configurações › Contato e guarda o lead. O site mostra esse mesmo endereço (`GET /api/contato`); `EMPRESA.email` é a reserva. O roteiro de exemplo foi exportado do seed do app.
- **Mapa**: tiles Esri World Light Gray (sem chave; a CARTO passou a exigir), como no app.
- **Deploy**: Railway, com um serviço (este repositório: `railway.json` faz o build do site e da API e sobe o servidor Hono) e um PostgreSQL. Variáveis: `DATABASE_URL` e `ADMIN_SENHA`. Veja `docs/DEPLOY.md`.
