/* Gera src/assets/maquete/paris.bin (JSON em gzip): a cidade da maquete 3D da abertura (components/maquete).
   Prédios, água, parques e ruas vêm do OpenStreetMap (blocos do OpenFreeMap, esquema OpenMapTiles),
   e a rota segue as ruas de verdade (OSRM a pé) entre as paradas do Dia 1 do roteiro de exemplo.
   Rode só se quiser mudar a área ou o dia:  node scripts/gerar-maquete.mjs
   Crédito obrigatório no rodapé: © OpenMapTiles © OpenStreetMap contributors. */
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";

const O = { lat: 48.8625, lng: 2.301 }; // centro da maquete
const AREA = { w: 2.274, e: 2.334, s: 48.8475, n: 48.882 };
const KX = 111320 * Math.cos((O.lat * Math.PI) / 180), KZ = 111195;
const CENTRO = [-60, -260]; // meio das paradas do Dia 1, em metros
const U = 2; // inteiros em meio metro
const m = (lng, lat) => [(lng - O.lng) * KX, (O.lat - lat) * KZ];
const Z = 14, N = 2 ** Z;
const tx = (lng) => ((lng + 180) / 360) * N;
const ty = (lat) => ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * N;
const deTile = (x, y) => m((x / N) * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / N))) * 180) / Math.PI);

/* recorte de polígono (Sutherland-Hodgman) no quadrado do bloco, para não repetir a sobra */
function recortar(anel, ext) {
  let p = anel;
  for (const [eixo, lim, maior] of [["x", 0, 1], ["x", ext, 0], ["y", 0, 1], ["y", ext, 0]]) {
    const dentro = (a) => (maior ? a[eixo] >= lim : a[eixo] <= lim), s = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], da = dentro(a), db = dentro(b);
      const corte = () => { const t = (lim - a[eixo]) / (b[eixo] - a[eixo]); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; };
      if (da) s.push(a);
      if (da !== db) s.push(corte());
    }
    p = s;
    if (!p.length) break;
  }
  return p;
}
function simplificar(p, tol) {
  if (p.length < 4) return p;
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const pilha = [[0, p.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop(); let max = 0, k = -1;
    const [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) {
      const d = L < 1e-6 ? Math.hypot(p[i][0] - ax, p[i][1] - ay) : Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / L;
      if (d > max) { max = d; k = i; }
    }
    if (max > tol) { keep[k] = 1; pilha.push([a, k], [k, b]); }
  }
  return p.filter((_, i) => keep[i]);
}
const areaDe = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const plano = (p) => p.flatMap(([x, y]) => [Math.round(x * U), Math.round(y * U)]);
/* deltas: números pequenos comprimem melhor */
const delta = (f) => f.map((v, i) => (i < 2 ? v : v - f[i - 2]));

const saida = { predios: [], agua: [], parques: [], ruas: [], rota: [], paradas: [] };
const tj = await (await fetch("https://tiles.openfreemap.org/planet")).json();
const conta = {};
for (let X = Math.floor(tx(AREA.w)); X <= Math.floor(tx(AREA.e)); X++)
  for (let Y = Math.floor(ty(AREA.n)); Y <= Math.floor(ty(AREA.s)); Y++) {
    const r = await fetch(tj.tiles[0].replace("{z}", Z).replace("{x}", X).replace("{y}", Y));
    const vt = new VectorTile(new PbfReader(new Uint8Array(await r.arrayBuffer())));
    const poligonos = (camada, filtro, tol, areaMin, cb) => {
      const l = vt.layers[camada]; if (!l) return;
      for (let i = 0; i < l.length; i++) {
        const f = l.feature(i); if (f.type !== 3 || !filtro(f.properties)) continue;
        /* anéis: positivo (horário na tela) é contorno, negativo é furo do contorno anterior */
        let atual = null; const grupos = [];
        for (const anel of f.loadGeometry()) {
          const pts = anel.slice(0, -1);
          const a = areaDe(pts.map((q) => [q.x, q.y]));
          const c = recortar(pts, l.extent).map((q) => deTile(X + q.x / l.extent, Y + q.y / l.extent));
          if (c.length < 3) { if (a > 0) atual = null; continue; }
          const s = simplificar([...c, c[0]], tol).slice(0, -1);
          if (s.length < 3) { if (a > 0) atual = null; continue; }
          if (a > 0) grupos.push((atual = { c: s, furos: [] }));
          else if (atual && Math.abs(areaDe(s)) > areaMin) atual.furos.push(s);
        }
        for (const g of grupos) if (Math.abs(areaDe(g.c)) >= areaMin) cb(g, f.properties);
      }
    };
    const [LX, LZ0] = m(AREA.w, AREA.n), [LX1, LZ1] = m(AREA.e, AREA.s);
    const naArea = (p) => p.some(([x, z]) => x > LX && x < LX1 && z > LZ0 && z < LZ1);
    poligonos("building", (p) => !p.hide_3d, 1.4, 70, (g, p) => {
      if (!naArea(g.c)) return;
      /* longe das paradas a neblina esconde: ficam só os prédios grandes */
      const [cx, cz] = g.c[0], perto = Math.hypot((cx - CENTRO[0]) / 1.0, (cz - CENTRO[1]) / 1.25);
      if (perto > 1250 && Math.abs(areaDe(g.c)) < 170) return;
      if (perto > 1900 && Math.abs(areaDe(g.c)) < 420) return;
      saida.predios.push([Math.round(p.render_height ?? 0), Math.round(p.render_min_height ?? 0), delta(plano(g.c)), ...g.furos.filter((f) => Math.abs(areaDe(f)) > 60).map((f) => delta(plano(f)))]);
    });
    poligonos("water", (p) => p.class !== "swimming_pool", 1.5, 200, (g) => saida.agua.push([delta(plano(g.c)), ...g.furos.map((f) => delta(plano(f)))]));
    for (const c of ["park", "landcover", "landuse"]) poligonos(c, (p) => { conta[c + ":" + p.class] = (conta[c + ":" + p.class] ?? 0) + 1; return c === "landcover" && /grass|wood/.test(p.class); }, 1.5, 150, (g, p) => naArea(g.c) && saida.parques.push([p.class === "wood" ? 1 : 0, delta(plano(g.c)), ...g.furos.map((f) => delta(plano(f)))]));
    const ruas = vt.layers.transportation;
    for (let i = 0; i < ruas.length; i++) {
      const f = ruas.feature(i), c = f.properties.class; if (f.type !== 2 || f.properties.brunnel === "tunnel") continue;
      const w = { motorway: 16, trunk: 18, primary: 16, secondary: 13, tertiary: 10, minor: 7 }[c]; if (!w) continue;
      for (const linha of f.loadGeometry()) {
        const p = simplificar(linha.map((q) => deTile(X + q.x / ruas.extent, Y + q.y / ruas.extent)), 1.5);
        if (naArea(p)) saida.ruas.push([w, f.properties.brunnel === "bridge" ? 1 : 0, delta(plano(p))]);
      }
    }
  }

/* a rota do Dia 1, do hotel até a volta ao hotel */
const ex = readFileSync("src/conteudo/exemplo-paris.ts", "utf8");
const hotel = [2.3065, 48.8566];
const dia1 = ex.slice(ex.indexOf("numero: 1, cor"), ex.indexOf("numero: 2, cor"));
const paradas = [...dia1.matchAll(/nome: "([^"]+)", lat: ([\d.]+), lng: ([\d.]+)/g)].map((q) => ({ nome: q[1], p: [Number(q[3]), Number(q[2])] }));
const pontos = [hotel, ...paradas.map((q) => q.p), hotel];
for (let i = 1; i < pontos.length; i++) {
  const r = await (await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${pontos[i - 1]};${pontos[i]}?overview=full&geometries=geojson`)).json();
  saida.rota.push(delta(plano(simplificar(r.routes[0].geometry.coordinates.map(([a, b]) => m(a, b)), 1.2))));
  await new Promise((s) => setTimeout(s, 1100));
}
saida.paradas = [{ nome: "hotel", p: hotel }, ...paradas].map((q) => ({ nome: q.nome, p: m(...q.p).map(Math.round) }));
/* o meio do Sena, da Pont Alexandre III à Pont d'Iéna: caminho do barco */
saida.sena = [[2.3136, 48.86365], [2.3078, 48.8635], [2.3015, 48.86315], [2.2965, 48.8619], [2.2925, 48.8596], [2.2893, 48.8569]].map((q) => m(...q).map(Math.round));
mkdirSync("src/assets/maquete", { recursive: true });
const j = JSON.stringify(saida);
writeFileSync("src/assets/maquete/paris.bin", gzipSync(j, { level: 9 })); // o navegador abre com DecompressionStream
const hs = saida.predios.map((p) => p[0]).sort((a, b) => a - b);
console.log({ predios: saida.predios.length, pts: saida.predios.reduce((s, p) => s + p.slice(2).reduce((t, a) => t + a.length / 2, 0), 0), agua: saida.agua.length, parques: saida.parques.length, ruas: saida.ruas.length, kb: j.length >> 10, gz: gzipSync(j).length >> 10, h: [hs[0], hs[hs.length >> 1], hs.at(-1)] }, saida.paradas, conta, saida.rota.map((r) => r.length / 2));
