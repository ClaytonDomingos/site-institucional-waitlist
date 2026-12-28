# Seja Seu Guia · site institucional

Site de uma página (React 19 + Vite 7 + TypeScript + Tailwind v4) que apresenta o Seja Seu Guia e leva ao cadastro do app (`https://sejaseuguia.com/cadastro`, `URL_CADASTRO` em `src/conteudo/site.ts`). O nome está em `MARCA` (`src/conteudo/site.ts`) e no `index.html`; nunca escreva o nome do produto direto num texto. Logos em `public/marca` e favicon em `public/`, **cópias dos arquivos do app** (`../clayton-ari-meu-guia/public`; se o logo mudar lá, copie de novo). No código: `Logotipo` e `Marca` (o logotipo como botão) em `components/layout.tsx`; horizontal no cabeçalho, empilhado no rodapé. Como rodar e onde está cada coisa: `README.md`. API do site e deploy: `docs/DEPLOY.md`.

## Design = o do app

O visual é o do app do protótipo (`../clayton-ari-meu-guia`, template Tech Standard, estilo ReUI). As regras de design de lá valem aqui: tokens de cor (nunca cor crua), escala tipográfica (`text-title-*`, `text-body`…, sem `text-sm/lg` nem `tracking-*`), classes de receita (`tile`, `frame`, `control`, `field`, `floating`…), um `Button variant="primary"` por área, `money` só para dinheiro, `purple` para IA, Card nunca dentro de Card.

- O kit (`src/components/ui`, `src/components/charts`) e `src/lib/format.ts`, `hooks.ts`, `store.tsx` são **cópias sem alteração** do app. Não edite: se precisar de algo novo, escreva fora deles. Se o kit do app mudar, copie de novo.
- Importe o kit de `@/components/ui`. Foto: `SafeImage`. Foto com miniatura de tela por cima: `FotoComTela`. Miniaturas: `MiniTelas.tsx` (spans no lugar de botões: são ilustrações).
- Aqui **pode** usar breakpoints (`sm:`, `md:`, `lg:`): é um site, não o app mobile. Confira em 390 px sem rolagem horizontal, e nos temas claro e escuro.
- `cn()` só junta classes: para trocar a altura de um `Button`, use `[&_button]:h-11` no pai (o `h-9` do kit não sai com `className`).
- Movimento: só a entrada do hero e os vídeos (`VideoApp`: mudo, toca quando aparece, com pausar e ouvir; respeita `prefers-reduced-motion`). Nada de fade em cada seção.

## Conteúdo

- **O site só promete o que o app faz hoje.** Antes de escrever uma funcionalidade, confira no app (`../../seja-seu-guia/seja-seu-guia-frontend` e `-backend`, `CLAUDE.md` e código). Assistente, foto e modo viagem são só do Premium: a seção leva a `nota`. `RECURSOS` só tem o que o plano Grátis tem. Não existem no app, e não entram no site: gastos de outros viajantes, cobrança do cliente da agência por link, avisos na véspera, tradução de cardápio ou placa por foto, parcelamento e preço de tabela para agência. Ingresso é vendido pelo parceiro, não por nós.
- **O site vende: pouco texto.** Hero com uma promessa, uma frase e um botão. Cada seção responde a uma pergunta de quem compra, com título de benefício e itens de uma linha. O pedido é sempre o mesmo: "Criar meu roteiro grátis" (nos planos e no cabeçalho, "Começar grátis"), que leva ao cadastro. Sem número de clientes, depoimento ou "mais escolhido" que não seja verdade.
- Vídeos do cliente: `src/assets/videos` e `src/conteudo/videos.ts` (visão geral no hero, ingressos e assistente nas seções). Vídeo de anúncio ("clique em Saiba Mais", remarketing, preço gravado) não entra.
- Textos, números, destinos, planos e dúvidas: `src/conteudo/site.ts`. Preço só para o viajante: tela usa `usePrecos()` (`src/lib/precos.ts`, `GET /api/planos`: mensal, anual, avulso e os roteiros grátis do cadastro, os do painel do app), nunca `PRECOS_RESERVA` direto; agência é **sob medida**, sem preço: o botão da seção de agências abre o "Falar com a gente" (`abrirContatoAgencia()`, `components/ContatoAgencia.tsx`, opções em `src/conteudo/contato-agencia.ts`), que vai para `POST /api/contato-agencia` e é repassado, de servidor para servidor, à API do app (`APP_API_URL`). O site não guarda o pedido nem tem chave de e-mail. URLs de imagem: `src/conteudo/imagens.ts` (só `images.unsplash.com`, com `w`/`h` na proporção do lugar; valide com curl). Não espalhe dados pelas seções.
- E-mail de contato: tela usa `useEmailContato()` (`src/lib/email-contato.ts`), nunca `EMPRESA.email` direto. O endereço é o do painel do app (Admin › Configurações › Contato), lido por `GET /api/contato`.
- Português do Brasil, frases curtas, sem ponto de exclamação; botões dizem a ação.
- Roteiro de exemplo (`exemplo-paris.ts`) vem do seed do app: não edite à mão, gere com `scripts/exportar-exemplo.ts`.

## Servidor

PostgreSQL + API Hono (`api/`), tudo no Railway, num serviço só: o servidor Hono serve o site (`dist/`) e a API (`/api`). **Não use Supabase** (decisão do cliente).

**A lista de espera foi encerrada** (o app abriu ao público): o site não inscreve mais, `/lista-de-espera` redireciona para o cadastro do app, e as inscrições antigas ficam no banco e em `/api/lista-espera.csv`. Texto livre do contato passa por `semFormula()` na API: nada começando com `= + - @`, que vira fórmula em planilha.

## Checagens antes de entregar

`pnpm build` · `pnpm testar:api` se mexer na API ou no SQL · capturas com `scripts/shot.mjs` (desktop e 390 px, claro e escuro).
