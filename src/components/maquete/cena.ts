import {
  AmbientLight,
  BackSide,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PCFShadowMap,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeUtils,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import type { CidadeMaquete } from "./dados";
import { PALETA_HORAS, type Vista } from "./roteiro";

/* ---------------------------------------------------------------------------
   A maquete de Paris: prédios, ruas, parques e o Sena do OpenStreetMap, e a
   Torre Eiffel, o Arco do Triunfo e a cúpula dos Inválidos modelados aqui. Um
   metro é uma unidade; x cresce para leste, z para o sul. Nada de React: o
   componente (Maquete.tsx) diz a vista, a hora e quanto da rota já foi andado.
--------------------------------------------------------------------------- */

const LARANJA = "#ffa704";
const EIFFEL = new Vector3(-476, 0, 456);
const ARCO = new Vector3(-439, 0, -1257);
const INVALIDOS = new Vector3(849, 0, 834);
const HOTEL = new Vector2(403, 656);

type XZ = [number, number];

/** desfaz as diferenças do arquivo (em meio metro) */
const aberto = (d: number[]): XZ[] => {
  const r: XZ[] = [];
  let x = 0;
  let z = 0;
  for (let i = 0; i < d.length; i += 2) {
    x += d[i];
    z += d[i + 1];
    r.push([x / 2, z / 2]);
  }
  return r;
};

/** sorteio sempre igual: a cidade não muda de uma visita para outra */
function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const passoEntre = (a: XZ, b: XZ) => Math.hypot(b[0] - a[0], b[1] - a[1]);

function normalDaLinha(p: XZ[], i: number): XZ {
  const a = p[Math.max(0, i - 1)];
  const b = p[Math.min(p.length - 1, i + 1)];
  const l = passoEntre(a, b) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}

/** o triângulo na ordem em que a face olha para cima (senão a luz vem por baixo) */
const paraCima = (v: Vector2[], [a, b, c]: number[]) => ((v[b].y - v[a].y) * (v[c].x - v[a].x) - (v[b].x - v[a].x) * (v[c].y - v[a].y) >= 0 ? [a, b, c] : [a, c, b]);

/** peças planas (água, parque, rua) juntas numa malha só */
class Malha {
  pos: number[] = [];
  idx: number[] = [];
  chao(contorno: XZ[], furos: XZ[][], y: number) {
    const [c, ...f] = [contorno, ...furos].map((g) => g.map(([x, z]) => new Vector2(x, z)));
    const base = this.pos.length / 3;
    const todos = [c, ...f].flat();
    for (const v of todos) this.pos.push(v.x, y, v.y);
    for (const t of ShapeUtils.triangulateShape(c, f)) this.idx.push(...paraCima(todos, t).map((i) => base + i));
  }
  fita(p: XZ[], largura: number, y: number) {
    const base = this.pos.length / 3;
    p.forEach(([x, z], i) => {
      const [nx, nz] = normalDaLinha(p, i);
      const m = largura / 2;
      this.pos.push(x + nx * m, y, z + nz * m, x - nx * m, y, z - nz * m);
      const k = base + i * 2;
      if (i) this.idx.push(k - 2, k, k - 1, k - 1, k, k + 1);
    });
  }
  geometria() {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.pos), 3));
    const n = new Float32Array(this.pos.length);
    for (let i = 1; i < n.length; i += 3) n[i] = 1;
    g.setAttribute("normal", new BufferAttribute(n, 3));
    g.setIndex(this.idx);
    return g;
  }
}

/* ------------------------------- prédios ---------------------------------- */

function geometriaPredios(cidade: CidadeMaquete) {
  const pos: number[] = [];
  const nor: number[] = [];
  /** x: metros ao longo da parede · y: semente do prédio · z: altura do prédio (negativa = telhado) */
  const inf: number[] = [];
  const idx: number[] = [];
  const r = sorteio(20260120);
  for (const [altura, base, ...aneis] of cidade.predios) {
    const lista = aneis.map(aberto);
    const [cx, cz] = lista[0][0];
    if (Math.hypot(cx - EIFFEL.x, cz - EIFFEL.z) < 95 || Math.hypot(cx - ARCO.x, cz - ARCO.z) < 45) continue;
    const semente = r();
    /* boa parte dos prédios não tem altura no mapa: varia em volta dos seis andares de Paris */
    const h = Math.min(altura > 5 && Math.abs(altura - 19) > 2 ? altura : 17 + semente * 8, 120);
    lista.forEach((anel, qual) => {
      const area = anel.reduce((s, [x, z], i) => {
        const [x2, z2] = anel[(i + 1) % anel.length];
        return s + x * z2 - x2 * z;
      }, 0);
      const lado = (area > 0 ? 1 : -1) * (qual === 0 ? 1 : -1);
      let u = 0;
      anel.forEach((a, i) => {
        const b = anel[(i + 1) % anel.length];
        const l = passoEntre(a, b);
        if (l < 0.5) return;
        const nx = ((b[1] - a[1]) / l) * lado;
        const nz = (-(b[0] - a[0]) / l) * lado;
        const k = pos.length / 3;
        pos.push(a[0], base, a[1], b[0], base, b[1], b[0], h, b[1], a[0], h, a[1]);
        for (let v = 0; v < 4; v++) nor.push(nx, 0, nz);
        inf.push(u, semente, h, u + l, semente, h, u + l, semente, h, u, semente, h);
        idx.push(...(lado > 0 ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3]));
        u += l;
      });
    });
    const v = lista.map((a) => a.map(([x, z]) => new Vector2(x, z)));
    const k = pos.length / 3;
    const todos = v.flat();
    for (const p of todos) {
      pos.push(p.x, h, p.y);
      nor.push(0, 1, 0);
      inf.push(0, semente, -h);
    }
    for (const t of ShapeUtils.triangulateShape(v[0], v.slice(1))) idx.push(...paraCima(todos, t).map((i) => k + i));
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("aInf", new BufferAttribute(new Float32Array(inf), 3));
  g.setIndex(idx);
  return g;
}

/* ------------------------------ Torre Eiffel ------------------------------ */

/** altura, meia largura da torre e meia espessura de cada perna */
const PERFIL: Array<[number, number, number]> = [
  [0, 62, 13],
  [20, 49, 11],
  [40, 39.5, 9],
  [57, 33, 8],
  [80, 25.5, 6.5],
  [100, 21, 5.5],
  [115, 18.5, 5],
  [140, 14, 4.6],
  [165, 11, 4.4],
  [195, 8.4, 4.2],
  [225, 6.6, 3.3],
  [250, 5.4, 2.7],
  [276, 4.6, 2.3],
];

function torreEiffel(material: Material) {
  const barras: Array<[Vector3, Vector3, number]> = [];
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const cantos = PERFIL.map(([y, l, e]) => {
        const [de, ate] = [l - e * 2, l];
        return [v(sx * de, y, sz * de), v(sx * ate, y, sz * de), v(sx * ate, y, sz * ate), v(sx * de, y, sz * ate)];
      });
      for (let i = 1; i < cantos.length; i++)
        for (let k = 0; k < 4; k++) {
          const [a, b, k2] = [cantos[i - 1], cantos[i], (k + 1) % 4];
          barras.push([a[k], b[k], i < 7 ? 2 : 1.5]);
          /* o xis de cada face, em dois lances, para ficar rendado */
          const am = a[k].clone().lerp(b[k], 0.5);
          const am2 = a[k2].clone().lerp(b[k2], 0.5);
          barras.push([a[k], am2, 0.95], [a[k2], am, 0.95], [am, b[k2], 0.95], [am2, b[k], 0.95], [b[k], b[k2], 1.2]);
        }
    }
  /* arcos entre as pernas */
  for (const giro of [0, 1, 2, 3])
    for (const raio of [37, 33]) {
      const q = new Quaternion().setFromAxisAngle(v(0, 1, 0), (giro * Math.PI) / 2);
      const p = Array.from({ length: 17 }, (_, i) => {
        const t = (i / 16) * Math.PI;
        return v(Math.cos(t) * raio, 12 + Math.sin(t) * (raio + 3), 46 - Math.sin(t) * 11).applyQuaternion(q);
      });
      for (let i = 1; i < p.length; i++) barras.push([p[i - 1], p[i], 1.3]);
    }
  const malha = new InstancedMesh(new BoxGeometry(1, 1, 1), material, barras.length);
  const m = new Matrix4();
  const cima = v(0, 1, 0);
  barras.forEach(([a, b, g], i) => {
    const d = b.clone().sub(a);
    const l = d.length();
    m.compose(a.clone().add(b).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(cima, d.normalize()), v(g, l, g));
    malha.setMatrixAt(i, m);
  });
  malha.castShadow = true;
  malha.frustumCulled = false;
  const grupo = new Group();
  grupo.add(malha);
  const peca = (g: BufferGeometry, y: number) => {
    const o = new Mesh(g, material);
    o.position.y = y;
    o.castShadow = true;
    grupo.add(o);
  };
  peca(new BoxGeometry(71, 5, 71), 57);
  peca(new BoxGeometry(41, 5, 41), 115);
  peca(new BoxGeometry(13, 6, 13), 276);
  peca(new CylinderGeometry(0.5, 2.6, 46, 8), 302);
  grupo.position.copy(EIFFEL);
  grupo.rotation.y = Math.PI / 4; // alinhada ao Campo de Marte
  return { grupo, barras };
}

/* -------------------------------- shaders --------------------------------- */

const ACASO = "float acaso(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }";

const CEU_VERT = `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const CEU_FRAG = /* glsl */ `
  uniform vec3 uAlto; uniform vec3 uHorizonte; uniform float uNoite; varying vec3 vDir;
  ${ACASO}
  void main(){
    float h = clamp(vDir.y, 0.0, 1.0);
    vec3 c = mix(uHorizonte, uAlto, pow(smoothstep(0.0, 0.24, h), 0.8));
    vec2 g = vec2(atan(vDir.z, vDir.x) * 90.0, vDir.y * 130.0);
    float e = step(0.9925, acaso(floor(g))) * smoothstep(0.32, 0.0, length(fract(g) - 0.5));
    c += e * uNoite * smoothstep(0.06, 0.3, h) * 0.75;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

const AGUA_VERT = /* glsl */ `
  varying vec3 vMundo; varying float vFundo;
  void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vMundo = w.xyz; vec4 v = viewMatrix * w; vFundo = -v.z; gl_Position = projectionMatrix * v; }`;
const AGUA_FRAG = /* glsl */ `
  uniform vec3 uAgua; uniform vec3 uHorizonte; uniform float uNoite; uniform float uTempo; uniform vec2 uNevoa;
  varying vec3 vMundo; varying float vFundo;
  ${ACASO}
  float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y); }
  void main(){
    vec3 d = normalize(cameraPosition - vMundo);
    float rasante = pow(1.0 - clamp(d.y, 0.0, 1.0), 2.2);
    vec3 c = mix(uAgua, uHorizonte, rasante * 0.7);
    /* reflexos miúdos, que somem com a distância */
    float o = ruido(vMundo.xz * vec2(0.16, 0.34) + uTempo * vec2(0.5, 0.2)) * ruido(vMundo.xz * vec2(0.31, 0.14) - uTempo * vec2(0.2, 0.4));
    c += smoothstep(0.4, 0.66, o) * smoothstep(1900.0, 500.0, vFundo) * mix(vec3(0.13), vec3(0.5, 0.26, 0.02), uNoite);
    c = mix(c, uHorizonte, smoothstep(uNevoa.x, uNevoa.y, vFundo));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

/** cada pedaço da rota é um retângulo com as pontas redondas: curva fechada não afina a fita */
const ROTA_VERT = /* glsl */ `
  attribute vec4 aFita; attribute vec2 aRumo;
  uniform float uMeia; uniform float uEscala;
  varying vec4 vFita; varying float vMeia;
  void main(){
    float m = uMeia * uEscala;
    float fim = aFita.x > 0.0 ? 1.0 : -1.0;
    vMeia = m;
    vFita = aFita;
    vFita.x += fim * m;
    vec3 p = position;
    p.xz += aRumo * fim * m + vec2(-aRumo.y, aRumo.x) * aFita.y * m;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const rotaFrag = (macia: boolean) => /* glsl */ `
  uniform float uRota; uniform float uForca; uniform vec3 uCor;
  varying vec4 vFita; varying float vMeia;
  void main(){
    float x = max(max(-vFita.x, vFita.x - vFita.z), 0.0);
    float d = length(vec2(x, vFita.y * vMeia)) / vMeia;
    if (d > 1.0 || vFita.w > uRota) discard;
    gl_FragColor = vec4(uCor, uForca * (${macia ? "pow(1.0 - d, 2.0)" : "1.0 - smoothstep(0.84, 1.0, d)"}));
    #include <colorspace_fragment>
  }`;

const LUZ_VERT = /* glsl */ `
  attribute float aQ; uniform float uTempo; uniform float uBrilho; uniform float uPonto; varying float vA;
  void main(){
    float t = fract(uTempo * (0.7 + aQ * 0.6) + aQ * 17.0);
    vA = uBrilho * smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.06, 0.3, t));
    vec4 v = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uPonto * 11000.0 / -v.z;
    gl_Position = projectionMatrix * v;
  }`;
const LUZ_FRAG = `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (vA < 0.01 || d > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.95, 0.8) * vA * pow(1.0 - d, 2.0) * 2.0, 1.0); }`;

/* ------------------------------- a cena ----------------------------------- */

export interface Quadro {
  vista: Vista;
  hora: number;
  /** de 0 a 7: um trecho por parada, o último volta ao hotel */
  rota: number;
  /** as luzes da torre piscando, de 0 a 1 */
  brilho: number;
  /** segundos, para a água, o barco e as luzes */
  tempo: number;
  /** a cidade brotando do chão, de 0 a 1 */
  subida: number;
}

export interface CenaMaquete {
  tamanho(largura: number, altura: number, dpr: number): void;
  quadro(q: Quadro): void;
  /** onde um ponto da cidade cai na tela, em px */
  naTela(x: number, y: number, z: number): { x: number; y: number; visivel: boolean };
  viajante(): [number, number, number];
  /** desliga as sombras em aparelho lento */
  economizar(): void;
  destruir(): void;
}

/** deixa a página respirar entre uma etapa e outra da montagem */
const folga = () => new Promise((ok) => setTimeout(ok));

export async function criarCena(canvas: HTMLCanvasElement, cidade: CidadeMaquete, celular: boolean): Promise<CenaMaquete> {
  const render = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  render.shadowMap.enabled = true;
  render.shadowMap.type = PCFShadowMap;
  render.shadowMap.autoUpdate = false;
  const cena = new Scene();
  const nevoa = new Fog(0xffffff, 1000, 4000);
  cena.fog = nevoa;
  const camera = new PerspectiveCamera(32, 1, 8, 9000);

  const u = {
    uNoite: { value: 1 },
    uTempo: { value: 0 },
    uSubida: { value: 0 },
    uBrilho: { value: 0 },
    uPonto: { value: 1 },
    uParede: { value: new Color() },
    uTelhado: { value: new Color() },
    uAlto: { value: new Color() },
    uHorizonte: { value: new Color() },
    uAgua: { value: new Color() },
    uNevoa: { value: new Vector2(1000, 4000) },
  };

  const ceu = new Mesh(new SphereGeometry(6000, 32, 16), new ShaderMaterial({ uniforms: u, side: BackSide, depthWrite: false, vertexShader: CEU_VERT, fragmentShader: CEU_FRAG }));
  ceu.renderOrder = -1;
  cena.add(ceu);

  const sol = new DirectionalLight(0xffffff, 3);
  const mapa = celular ? 1536 : 3072;
  sol.shadow.mapSize.set(mapa, mapa);
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 2.2;
  sol.castShadow = true;
  const hemisferio = new HemisphereLight(0xffffff, 0xffffff, 1);
  cena.add(sol, sol.target, hemisferio, new AmbientLight(0xffffff, 0.55));

  /* chão, parques, ruas e água, em alturas um pouco diferentes para não brigarem */
  const fosco = () => new MeshLambertMaterial();
  const [mChao, mParque, mRua, mAvenida, mPonte, mArvore, mFerro, mPedra] = Array.from({ length: 8 }, fosco);
  const mOuro = new MeshLambertMaterial({ color: "#f2b21b" });
  const mAgua = new ShaderMaterial({ uniforms: u, side: DoubleSide, vertexShader: AGUA_VERT, fragmentShader: AGUA_FRAG });

  const chao = new Mesh(new PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), mChao);
  chao.position.y = -0.6;
  chao.receiveShadow = true;
  cena.add(chao);

  const plano = (malha: Malha, material: Material) => {
    const o = new Mesh(malha.geometria(), material);
    o.receiveShadow = true;
    cena.add(o);
    return o;
  };
  const [parques, agua, ruas, avenidas, pontes] = Array.from({ length: 5 }, () => new Malha());
  for (const [, contorno, ...furos] of cidade.parques) parques.chao(aberto(contorno), furos.map(aberto), 0.2);
  for (const [contorno, ...furos] of cidade.agua) agua.chao(aberto(contorno), furos.map(aberto), 0.8);

  await folga();
  const arvores: XZ[] = [];
  const r = sorteio(7);
  for (const [largura, ponte, d] of cidade.ruas) {
    const p = aberto(d);
    const larga = largura >= 13;
    if (ponte) pontes.fita(p, largura + 6, 5);
    else (larga ? avenidas : ruas).fita(p, largura, larga ? 0.6 : 0.4);
    if (ponte || !larga) continue;
    /* avenida de Paris tem fileira de árvores */
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      const l = passoEntre(a, b);
      const [nx, nz] = normalDaLinha([a, b], 0);
      const o = largura / 2 + 5;
      for (let s = 7; s < l; s += 15) {
        const x = a[0] + ((b[0] - a[0]) * s) / l;
        const z = a[1] + ((b[1] - a[1]) * s) / l;
        arvores.push([x + nx * o, z + nz * o], [x - nx * o, z - nz * o]);
      }
    }
  }
  plano(parques, mParque);
  plano(agua, mAgua);
  plano(ruas, mRua);
  plano(avenidas, mAvenida);
  plano(pontes, mPonte).castShadow = true;

  await folga();
  /* árvores dos parques, soltas dentro de cada gramado */
  for (const [bosque, contorno] of cidade.parques) {
    const p = aberto(contorno);
    const [xs, zs] = [p.map((q) => q[0]), p.map((q) => q[1])];
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    const n = Math.min(260, ((x1 - x0) * (z1 - z0)) / (bosque ? 130 : 420));
    for (let i = 0; i < n; i++) {
      const [x, z] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)];
      let dentro = false;
      for (let a = 0, b = p.length - 1; a < p.length; b = a++)
        if (p[a][1] > z !== p[b][1] > z && x < ((p[b][0] - p[a][0]) * (z - p[a][1])) / (p[b][1] - p[a][1]) + p[a][0]) dentro = !dentro;
      if (dentro) arvores.push([x, z]);
    }
  }
  const perto = arvores.filter(([x, z]) => Math.hypot(x + 60, z + 260) < 1900 && Math.hypot(x - EIFFEL.x, z - EIFFEL.z) > 90 && Math.hypot(x - ARCO.x, z - ARCO.z) > 60);
  const qtd = Math.min(perto.length, celular ? 3000 : 8000);
  mArvore.flatShading = true;
  const copas = new InstancedMesh(new IcosahedronGeometry(1, 0), mArvore, qtd);
  const mm = new Matrix4();
  for (let i = 0; i < qtd; i++) {
    const [x, z] = perto[Math.floor((i * perto.length) / qtd)];
    const t = 4.2 + r() * 2.6;
    copas.setMatrixAt(i, mm.compose(new Vector3(x, t * 1.15, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), r() * 6), new Vector3(t, t * 1.25, t)));
  }
  copas.castShadow = true;
  copas.frustumCulled = false;
  cena.add(copas);

  /* prédios: parede clara, telhado de zinco e, à noite, as janelas acesas */
  const mPredio = fosco();
  mPredio.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aInf; varying vec3 vInf; varying float vAlt; uniform float uSubida;")
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        float longe = distance(position.xz, vec2(${HOTEL.x.toFixed(1)}, ${HOTEL.y.toFixed(1)}));
        float t = clamp((uSubida * 3700.0 - longe) / 520.0, 0.0, 1.0);
        transformed.y *= 1.0 - pow(1.0 - t, 3.0) * cos(t * 5.0);
        vInf = aInf; vAlt = position.y;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vInf; varying float vAlt; uniform vec3 uParede; uniform vec3 uTelhado; uniform float uNoite;\n${ACASO}`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `float alturaP = abs(vInf.z);
        float naParede = vInf.z < 0.0 ? 0.0 : 1.0;
        float telhado = max(1.0 - naParede, smoothstep(alturaP - 3.9, alturaP - 3.6, vAlt));
        diffuseColor.rgb = mix(uParede * (0.93 + 0.1 * vInf.y), uTelhado * (0.9 + 0.2 * vInf.y), telhado);
        vec2 g = vec2(vInf.x / 3.4, vAlt / 3.3);
        vec2 f = fract(g);
        /* de longe as janelas viram uma média, senão cintilam */
        float nitido = 1.0 - smoothstep(0.35, 0.95, max(fwidth(g.x), fwidth(g.y)));
        float vao = step(0.3, f.x) * step(f.x, 0.72) * step(0.24, f.y) * step(f.y, 0.8);
        diffuseColor.rgb *= 1.0 - 0.3 * vao * nitido * naParede * (1.0 - uNoite) * (1.0 - telhado * 0.5);
        float acesa = step(0.62, acaso(floor(g) + vInf.y * 91.0));
        float luzJanela = mix(0.05, vao * acesa, nitido) * naParede * uNoite;`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `outgoingLight += mix(vec3(1.0, 0.36, 0.02), vec3(1.0, 0.62, 0.2), acaso(floor(g) * 1.7)) * luzJanela * 1.25;
        #include <opaque_fragment>`,
      );
  };
  await folga();
  const predios = new Mesh(geometriaPredios(cidade), mPredio);
  predios.receiveShadow = true;
  predios.castShadow = true;
  predios.frustumCulled = false;
  cena.add(predios);

  await folga();
  /* monumentos */
  const { grupo: torre, barras } = torreEiffel(mFerro);
  cena.add(torre);

  const frente = new Shape([new Vector2(-22.5, 0), new Vector2(22.5, 0), new Vector2(22.5, 50), new Vector2(-22.5, 50)]);
  const vaoArco = new Path();
  vaoArco.moveTo(-7.3, 0.01);
  vaoArco.lineTo(-7.3, 22);
  vaoArco.absarc(0, 22, 7.3, Math.PI, 0, true);
  vaoArco.lineTo(7.3, 0.01);
  frente.holes.push(vaoArco);
  const arco = new Group();
  arco.add(
    new Mesh(new ExtrudeGeometry(frente, { depth: 22, bevelEnabled: false }).translate(0, 0, -11), mPedra),
    new Mesh(new BoxGeometry(49, 2.6, 26).translate(0, 39, 0), mPedra),
    new Mesh(new BoxGeometry(48, 1.8, 25).translate(0, 50.5, 0), mPedra),
  );
  arco.position.copy(ARCO);
  arco.rotation.y = Math.atan2(812, 380); // de frente para a Champs-Élysées

  const cupula = new Group();
  cupula.add(
    new Mesh(new CylinderGeometry(15, 15, 30, 24).translate(0, 48, 0), mPedra),
    new Mesh(new SphereGeometry(15.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.35, 1).translate(0, 63, 0), mOuro),
    new Mesh(new ConeGeometry(3, 24, 10).translate(0, 95, 0), mOuro),
  );
  cupula.position.copy(INVALIDOS);
  cena.add(arco, cupula);

  /* o barco do passeio pelo Sena */
  const barco = new Group();
  barco.add(
    new Mesh(new BoxGeometry(10, 4, 50).translate(0, 2.5, 0), new MeshLambertMaterial({ color: "#ffffff" })),
    new Mesh(new BoxGeometry(8, 3.6, 36).translate(0, 6, -2), new MeshLambertMaterial({ color: LARANJA, emissive: LARANJA, emissiveIntensity: 0.35 })),
  );
  cena.add(barco);
  for (const g of [arco, cupula, barco])
    for (const o of g.children) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  const curso = cidade.sena.map(([x, z]) => new Vector3(x, 0.8, z));

  /* a rota: uma fita acesa, com brilho em volta, que também aparece por trás dos prédios */
  const trechos = cidade.rota.map(aberto);
  const comprimento = trechos.map((p) => p.slice(1).reduce((s, b, i) => s + passoEntre(p[i], b), 0));
  const rPos: number[] = [];
  const rFita: number[] = [];
  const rRumo: number[] = [];
  const rIdx: number[] = [];
  trechos.forEach((p, t) => {
    let andado = 0;
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      const l = passoEntre(a, b);
      if (l < 0.1) continue;
      const n = rPos.length / 3;
      for (const [q, ao] of [
        [a, 0],
        [b, l],
      ] as Array<[XZ, number]>)
        for (const lado of [1, -1]) {
          rPos.push(q[0], 3, q[1]);
          rFita.push(ao, lado, l, t + (andado + ao) / comprimento[t]);
          rRumo.push((b[0] - a[0]) / l, (b[1] - a[1]) / l);
        }
      rIdx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      andado += l;
    }
  });
  const gRota = new BufferGeometry();
  gRota.setAttribute("position", new BufferAttribute(new Float32Array(rPos), 3));
  gRota.setAttribute("aFita", new BufferAttribute(new Float32Array(rFita), 4));
  gRota.setAttribute("aRumo", new BufferAttribute(new Float32Array(rRumo), 2));
  gRota.setIndex(rIdx);
  const uRota = { value: 0 };
  const uEscala = { value: 1 };
  const fita = (meia: number, forca: number, macia: boolean, porCima: boolean, ordem: number) => {
    const o = new Mesh(
      gRota,
      new ShaderMaterial({
        uniforms: { uRota, uEscala, uMeia: { value: meia }, uForca: { value: forca }, uCor: { value: new Color(LARANJA) } },
        transparent: true,
        depthWrite: false,
        depthTest: !porCima,
        side: DoubleSide,
        vertexShader: ROTA_VERT,
        fragmentShader: rotaFrag(macia),
      }),
    );
    o.frustumCulled = false;
    o.renderOrder = ordem;
    cena.add(o);
  };
  fita(30, 0.2, true, true, 5);
  fita(6.5, 0.5, false, true, 6);
  fita(6.5, 1, false, false, 7);

  /* quem anda na rota */
  const viajante = new Mesh(new SphereGeometry(1, 20, 14), new MeshBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true, fog: false }));
  viajante.renderOrder = 9;
  cena.add(viajante);
  const naRota = (v: number): XZ => {
    const t = Math.min(trechos.length - 1, Math.floor(v));
    const p = trechos[t];
    let falta = (v - t) * comprimento[t];
    for (let i = 1; i < p.length; i++) {
      const l = passoEntre(p[i - 1], p[i]);
      if (falta <= l) {
        const k = l ? falta / l : 0;
        return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k];
      }
      falta -= l;
    }
    return p[p.length - 1];
  };

  /* as luzinhas que piscam na torre à noite */
  const luzes: number[] = [];
  const quando: number[] = [];
  for (let i = 0; i < 900; i++) {
    const [a, b] = barras[Math.floor(r() * barras.length)];
    const p = a.clone().lerp(b, r());
    luzes.push(p.x * 1.03, p.y, p.z * 1.03);
    quando.push(r());
  }
  const gLuz = new BufferGeometry();
  gLuz.setAttribute("position", new BufferAttribute(new Float32Array(luzes), 3));
  gLuz.setAttribute("aQ", new BufferAttribute(new Float32Array(quando), 1));
  const cintilar = new Points(gLuz, new ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: LUZ_VERT, fragmentShader: LUZ_FRAG }));
  cintilar.frustumCulled = false;
  torre.add(cintilar);

  /* ------------------------------ a cada quadro ----------------------------- */

  type Cor = keyof (typeof PALETA_HORAS)[number]["cores"];
  const CORES: Array<[Color, Cor]> = [
    [u.uAlto.value, "alto"],
    [u.uHorizonte.value, "horizonte"],
    [u.uParede.value, "parede"],
    [u.uTelhado.value, "telhado"],
    [u.uAgua.value, "agua"],
    [mChao.color, "chao"],
    [mRua.color, "rua"],
    [mAvenida.color, "rua"],
    [mPonte.color, "ponte"],
    [mParque.color, "parque"],
    [mArvore.color, "arvore"],
    [mFerro.color, "ferro"],
    [mPedra.color, "parede"],
    [sol.color, "sol"],
  ];
  /* brilho próprio à noite: a torre acesa, os monumentos iluminados, os postes das avenidas */
  const ACESOS: Array<[MeshLambertMaterial, number]> = [
    [mFerro, 0.95],
    [mPedra, 0.5],
    [mOuro, 0.7],
    [mAvenida, 0.24],
    [mRua, 0.045],
  ];
  const tmp = new Color();
  const proj = new Vector3();
  let sombraEm = "";
  let forcaSombra = 0;
  let sombras = true;
  let [larg, alt] = [1, 1];

  return {
    tamanho(l, a, dpr) {
      [larg, alt] = [l, a];
      render.setPixelRatio(dpr);
      render.setSize(l, a, false);
      camera.aspect = l / a;
      u.uPonto.value = dpr * (a / 900);
    },
    quadro({ vista, hora, rota, brilho, tempo, subida }) {
      let j = 1;
      while (j < PALETA_HORAS.length - 1 && PALETA_HORAS[j].hora < hora) j++;
      const [p, q] = [PALETA_HORAS[j - 1], PALETA_HORAS[j]];
      const t = Math.min(1, Math.max(0, (hora - p.hora) / (q.hora - p.hora)));
      const mix = (a: number, b: number) => a + (b - a) * t;
      for (const [alvo, campo] of CORES) alvo.set(p.cores[campo]).lerp(tmp.set(q.cores[campo]), t);
      nevoa.color.copy(u.uHorizonte.value);
      const noite = mix(p.noite, q.noite);
      for (const [m, forca] of ACESOS) m.emissive.set("#ff951a").multiplyScalar(noite * forca);
      sol.intensity = mix(p.luz, q.luz);
      hemisferio.intensity = mix(p.ceu, q.ceu);
      hemisferio.color.copy(u.uAlto.value).lerp(tmp.set("#ffffff"), 0.55 * (1 - noite));
      hemisferio.groundColor.copy(mChao.color);
      u.uNoite.value = noite;
      u.uTempo.value = tempo;
      u.uBrilho.value = brilho;
      u.uSubida.value = subida;

      /* o sol nasce a leste, passa pelo sul e se põe a oeste; a sombra só é refeita quando muda */
      const azSol = ((mix(p.sol[0], q.sol[0]) - 90) * Math.PI) / 180;
      const elSol = (mix(p.sol[1], q.sol[1]) * Math.PI) / 180;
      const raio = Math.min(1500, Math.max(520, vista.dist * 0.95));
      /* a sombra entra depois que a cidade brota, clareando: ligar e desligar a luz recompilaria os materiais */
      if (subida >= 1) forcaSombra = Math.min(1, forcaSombra + 0.03);
      sol.shadow.intensity = subida >= 1 ? forcaSombra : 0;
      const chave = `${Math.round(hora * 24)}|${Math.round(vista.x / 14)}|${Math.round(vista.z / 14)}|${Math.round(raio / 25)}`;
      if (sombras && subida >= 1 && chave !== sombraEm) {
        sombraEm = chave;
        sol.target.position.set(vista.x, 0, vista.z);
        sol.position.set(vista.x + Math.cos(azSol) * Math.cos(elSol) * 2600, Math.sin(elSol) * 2600, vista.z + Math.sin(azSol) * Math.cos(elSol) * 2600);
        const c = sol.shadow.camera;
        c.left = c.bottom = -raio;
        c.right = c.top = raio;
        c.near = 600;
        c.far = 5200;
        c.updateProjectionMatrix();
        render.shadowMap.needsUpdate = true;
      } else if (!sombras || subida < 1) {
        sol.target.position.set(0, 0, 0);
        sol.position.set(Math.cos(azSol) * Math.cos(elSol), Math.sin(elSol), Math.sin(azSol) * Math.cos(elSol));
      }

      const az = (vista.giro * Math.PI) / 180;
      const el = (vista.altura * Math.PI) / 180;
      camera.position.set(vista.x + vista.dist * Math.cos(el) * Math.sin(az), vista.y + vista.dist * Math.sin(el), vista.z + vista.dist * Math.cos(el) * Math.cos(az));
      camera.lookAt(vista.x, vista.y, vista.z);
      camera.setViewOffset(larg, alt, -vista.desvioX * larg, -vista.desvioY * alt, larg, alt);
      ceu.position.copy(camera.position);
      nevoa.near = vista.dist * 0.9 + 250;
      nevoa.far = vista.dist * 1.1 + 1750;
      u.uNevoa.value.set(nevoa.near, nevoa.far);

      uRota.value = rota;
      uEscala.value = Math.min(1.6, Math.max(0.55, vista.dist / 1100));
      const [vx, vz] = naRota(Math.max(0, Math.min(trechos.length - 0.0001, rota)));
      viajante.position.set(vx, 6, vz);
      viajante.scale.setScalar(subida < 1 ? 0.001 : Math.max(4, vista.dist * 0.0095));
      /* parado, quem marca o lugar é o nome da parada */
      viajante.visible = subida < 1 || Math.abs(rota - Math.round(rota)) > 0.004; // na entrada também, para já nascer compilado

      const v = (tempo * 0.012) % 2;
      const k = (v < 1 ? v : 2 - v) * (curso.length - 1);
      const i = Math.min(curso.length - 2, Math.floor(k));
      barco.position.lerpVectors(curso[i], curso[i + 1], k - i);
      barco.lookAt(curso[i + 1]);

      render.render(cena, camera);
    },
    naTela(x, y, z) {
      proj.set(x, y, z).project(camera);
      return { x: ((proj.x + 1) / 2) * larg, y: ((1 - proj.y) / 2) * alt, visivel: proj.z < 1 && Math.abs(proj.x) < 1.05 && Math.abs(proj.y) < 1.05 };
    },
    viajante: () => [viajante.position.x, 6, viajante.position.z],
    economizar() {
      sombras = false;
      sol.castShadow = false;
    },
    destruir() {
      cena.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        for (const x of [m.material ?? []].flat()) x.dispose();
      });
      render.dispose();
    },
  };
}
