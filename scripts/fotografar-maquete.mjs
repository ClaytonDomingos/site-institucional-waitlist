/* Fotos da maquete, tiradas da própria cena 3D: a reserva da abertura (noite.webp), o fundo do convite
   final (amanhecer.webp) e a imagem de compartilhamento (public/compartilhar.jpg).
   Requer `pnpm dev` (porta 5211) e o Chrome. Rode se mudar a luz ou a cidade:
     node scripts/fotografar-maquete.mjs */
import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const FOTOS = [
  { arquivo: "src/assets/maquete/noite.webp", tipo: "image/webp", w: 2000, h: 1200, hora: 18.6, rota: 7, vista: { x: -420, y: 118, z: 330, dist: 1150, giro: 58, altura: 13, desvioX: 0.18, desvioY: 0 } },
  { arquivo: "src/assets/maquete/amanhecer.webp", tipo: "image/webp", w: 2200, h: 1300, hora: 17.6, rota: 0, vista: { x: -330, y: 150, z: 250, dist: 1050, giro: 112, altura: 8, desvioX: 0.2, desvioY: 0.06 } },
  { arquivo: "public/compartilhar.jpg", tipo: "image/jpeg", w: 1200, h: 630, hora: 18.6, rota: 7, vista: { x: -420, y: 118, z: 330, dist: 1050, giro: 58, altura: 13, desvioX: 0, desvioY: 0.02 } },
];

const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
await page.route("**/estudio", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html>" }));
await page.goto("http://localhost:5211/estudio");
for (const f of FOTOS) {
  const dados = await page.evaluate(async (f) => {
    const [{ criarCena }, { carregarCidade }] = await Promise.all([import("/src/components/maquete/cena.ts"), import("/src/components/maquete/dados.ts")]);
    const grande = document.createElement("canvas");
    const cena = await criarCena(grande, await carregarCidade(), false);
    cena.tamanho(f.w, f.h, 2);
    for (let i = 0; i < 40; i++) cena.quadro({ vista: f.vista, hora: f.hora, rota: f.rota, brilho: 0, tempo: 20, subida: 1 });
    const c = Object.assign(document.createElement("canvas"), { width: f.w, height: f.h });
    const x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(grande, 0, 0, f.w, f.h);
    cena.destruir();
    return c.toDataURL(f.tipo, 0.8);
  }, f);
  const bytes = Buffer.from(dados.split(",")[1], "base64");
  writeFileSync(f.arquivo, bytes);
  console.log(f.arquivo, `${bytes.length >> 10} KB`);
}
await browser.close();
