import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

/* Site institucional do Seja Seu Guia. Porta 5211 (o app do protótipo usa a 5210).
   No dev, /api vai para a API Hono (pnpm dev:api, porta 8787); em produção o
   mesmo servidor serve site e API.
   Duas páginas: index.html (o site) e lp.html (a de anúncio, em /lp). */
const enderecoDaViagem = (req: Connect.IncomingMessage, _res: unknown, segue: Connect.NextFunction) => {
  req.url = req.url?.replace(/^\/lp(?=\/?(\?|$))\/?/, "/lp.html");
  segue();
};
const paginaDeAnuncio: Plugin = {
  name: "pagina-de-anuncio",
  configureServer: (s) => void s.middlewares.use(enderecoDaViagem),
  configurePreviewServer: (s) => void s.middlewares.use(enderecoDaViagem),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), paginaDeAnuncio],
  build: { rollupOptions: { input: ["index.html", "lp.html"] } },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  server: { port: 5211, strictPort: false, proxy: { "/api": `http://localhost:${process.env.API_PORTA ?? 8787}` } },
});
