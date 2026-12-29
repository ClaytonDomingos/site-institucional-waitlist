# Seja Seu Guia · site institucional

Site de uma página (React 19 + Vite 7 + TypeScript + Tailwind v4) que apresenta o Seja Seu Guia e leva ao cadastro do app (`https://app.sejaseuguia.com/cadastro`, `URL_CADASTRO` em `src/conteudo/site.ts`). O nome está em `MARCA` (`src/conteudo/site.ts`) e no `index.html`; nunca escreva o nome do produto direto num texto. Logos em `public/marca` e favicon em `public/`, **cópias dos arquivos do app** (`../clayton-ari-meu-guia/public`; se o logo mudar lá, copie de novo). No código: `Logotipo` e `Marca` (o logotipo como botão) em `components/layout.tsx`; horizontal no cabeçalho, empilhado no rodapé. Como rodar e onde está cada coisa: `README.md`. API do site e deploy: `docs/DEPLOY.md`.

## Design = o da marca

A página tem a cara do logotipo, não a do painel do app: azul `#13017c`, azul-noite `#0b0152`, laranja `#ffa704` e gelo `#eceefb`; títulos em Gabarito, texto em Inter. Um tema só (sem tema escuro). Os tokens e as classes do site (`.titulo-capa`, `.titulo-secao`, `.botao`, `.pino`, `.cartao-parada`…) ficam na seção "site" do fim de `src/index.css`, dentro de `@layer components`.

- **A maquete é a peça central** (`src/components/maquete`): Paris em 3D (three.js) com prédios, ruas e rio reais do OpenStreetMap. A rolagem faz o Dia 1 do roteiro de exemplo acontecer. `cena.ts` desenha, `roteiro.ts` tem as câmeras e as horas, `Maquete.tsx` liga a rolagem, `secoes/Abertura.tsx` tem os textos. Horários e trajetos vêm de `exemplo-paris.ts`: se o exemplo mudar, confira `PINOS` e `TOMADAS` e gere a cidade de novo.
- A cena é carregada à parte. Sem WebGL, com economia de dados ou em erro, fica a foto `noite.webp`; com `prefers-reduced-motion`, a câmera troca de parada sem voar. Não quebre nenhum dos três.
- Desempenho: no laço da maquete, não leia medidas nem mude variável CSS no palco a cada quadro (refaz o estilo da seção inteira). Não ligue nem desligue luz ou sombra no meio (recompila os materiais).
- Movimento só onde explica o produto: a maquete, os vídeos (`VideoApp`: mudo, só o da frente toca, com pausar e ouvir), o dia que se refaz no modo viagem e a marca da agência. Nada de fade em cada seção.
- O kit (`src/components/ui`, `src/components/charts`) e `src/lib/format.ts`, `hooks.ts`, `store.tsx` são **cópias sem alteração** do app (hoje servem ao formulário das agências). Não edite: escreva fora deles.
- Celular: a barra do navegador some ao rolar e a tela cresce. O palco usa `lvh`, e o que se lê, `dvh`; com `svh` sobra uma faixa vazia embaixo. O Chrome do computador não mostra isso: confira num celular ou emulador.
- Confira em 320, 390, 768, 1024 e 1440 px, sem rolagem horizontal.
- O rodapé leva o crédito "© OpenMapTiles © OpenStreetMap contributors": é exigência da licença dos dados da maquete. Não tire.

## Conteúdo

- **O site só promete o que o app faz hoje.** Antes de escrever uma funcionalidade, confira no app (`../../seja-seu-guia/seja-seu-guia-frontend` e `-backend`, `CLAUDE.md` e código). Assistente, foto e modo viagem são só do Premium: a seção diz isso. `RECURSOS` só tem o que o plano Grátis tem. Não existem no app, e não entram no site: gastos de outros viajantes, cobrança do cliente da agência por link, avisos na véspera, tradução de cardápio ou placa por foto, parcelamento e preço de tabela para agência. Ingresso é vendido pelo parceiro, não por nós.
- **O site vende: pouco texto.** Abertura com uma promessa, uma frase e um botão. Cada seção responde a uma pergunta de quem compra, com título de benefício e itens de uma linha. O pedido é sempre o mesmo: "Criar meu roteiro grátis", que leva ao cadastro. O botão do cabeçalho é "Entrar" e leva ao login do app (pedido do cliente). Sem número de clientes, depoimento ou "mais escolhido" que não seja verdade.
- Vídeos do cliente: `src/assets/videos` e `src/conteudo/videos.ts` (os três em "Veja o app trabalhar"). Vídeo de anúncio ("clique em Saiba Mais", remarketing, preço gravado) não entra.
- Textos, números, destinos, planos e dúvidas: `src/conteudo/site.ts`. Preço só para o viajante: tela usa `usePrecos()` (`src/lib/precos.ts`, `GET /api/planos`: mensal, anual, avulso e os roteiros grátis do cadastro, os do painel do app), nunca `PRECOS_RESERVA` direto; agência é **sob medida**, sem preço: o botão da seção de agências abre o "Falar com a gente" (`abrirContatoAgencia(nome)`, `components/ContatoAgencia.tsx`, opções em `src/conteudo/contato-agencia.ts`), que vai para `POST /api/contato-agencia` e é repassado, de servidor para servidor, à API do app (`APP_API_URL`). O site não guarda o pedido nem tem chave de e-mail. URLs de imagem: `src/conteudo/imagens.ts` (só `images.unsplash.com`, com `w`/`h` na proporção do lugar; valide com curl). Não espalhe dados pelas seções.
- E-mail de contato: tela usa `useEmailContato()` (`src/lib/email-contato.ts`), nunca `EMPRESA.email` direto. O endereço é o do painel do app (Admin › Configurações › Contato), lido por `GET /api/contato`.
- Português do Brasil, frases curtas, sem ponto de exclamação; botões dizem a ação.
- Roteiro de exemplo (`exemplo-paris.ts`) vem do seed do app: não edite à mão, gere com `scripts/exportar-exemplo.ts`.

## Página de anúncio (`/lp`)

Para quem vem do tráfego pago. Entrada própria (`lp.html` → `src/viagem.tsx` → `src/pages/Viagem.tsx`, `noindex`, sem three.js): a abertura já pergunta a cidade, depois datas, quem vai e estilos, e termina em "Criar minha conta grátis".

- **Nada pago aqui**: nenhuma chamada ao Google. A busca de cidade usa a lista embutida (`src/conteudo/cidades.json`, gerada por `node scripts/gerar-cidades.mjs`) e, para o resto do mundo, `GET /api/cidades` (OpenStreetMap: Photon, com o Nominatim de reserva). Hospedagem, atrações e o resto do questionário só depois do cadastro, no app.
- **As respostas vão no endereço** de `/cadastro` (ou `/login`), montado por `comRespostas()` em `src/lib/viagem.ts`, junto com `utm_*`, `fbclid`, `gclid` e parecidos. Quem lê é o app, em `src/lib/viagemDoSite.ts` do `seja-seu-guia-frontend`: mudou um nome de parâmetro, um estilo ou um grupo, mude nos dois.
- Anúncio de uma cidade só: `/lp?destino=<id do destino>` (paris, lisboa, roma…) abre direto nas datas.
- **Desenhada primeiro para o celular** (pedido do cliente): fundo branco, uma pergunta por tela, a ação presa embaixo. Nada de foto atrás do formulário nem letreiro de aeroporto (as duas coisas foram recusadas): a foto da cidade só aparece dentro da janela do avião (`components/viagem/Janela.tsx`; a persiana abre uma vez), e a cidade sem foto nossa mostra o céu.

## Servidor

PostgreSQL + API Hono (`api/`), tudo no Railway, num serviço só: o servidor Hono serve o site (`dist/`) e a API (`/api`). **Não use Supabase** (decisão do cliente).

**A lista de espera foi encerrada** (o app abriu ao público): o site não inscreve mais, `/lista-de-espera` redireciona para o cadastro do app, e as inscrições antigas ficam no banco e em `/api/lista-espera.csv`. Texto livre do contato passa por `semFormula()` na API: nada começando com `= + - @`, que vira fórmula em planilha.

## Checagens antes de entregar

`pnpm build` · `pnpm testar:api` se mexer na API ou no SQL · capturas com `scripts/shot.mjs` (desktop e 390 px). Se mudar a maquete, `node scripts/fotografar-maquete.mjs` refaz as fotos e a imagem de compartilhar.
