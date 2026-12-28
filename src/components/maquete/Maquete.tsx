import { useEffect, useRef, useState, type RefObject } from "react";
import { EXEMPLO } from "@/conteudo/exemplo-paris";
import { cn } from "@/lib/format";
import noite from "@/assets/maquete/noite.webp";
import type { CenaMaquete } from "./cena";
import { TOMADAS, quadroEm } from "./roteiro";

/* ---------------------------------------------------------------------------
   O palco da maquete: carrega a cena 3D (pesada, por isso à parte do resto),
   liga a rolagem da seção ao momento do dia e põe os nomes das paradas em cima
   dos lugares. Sem WebGL, com economia de dados ou se algo falhar, fica a foto
   da maquete à noite, e a página continua inteira.
--------------------------------------------------------------------------- */

const ULTIMO = TOMADAS.length - 1;
const PARADAS = EXEMPLO.dias[0].paradas;
const suave = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** `x` e `z` em metros, na mesma ordem de cidade.paradas (o hotel é o primeiro); `y`: altura do nome */
const PINOS = [
  { nome: "Seu hotel", hora: "", x: 403, y: 24, z: 656 },
  ...[
    [-476, 0, 456],
    [388, 24, 656],
    [-857, 8, 100],
    [-439, 54, -1257],
    [373, 24, -877],
    [354, 8, -165],
  ].map(([x, y, z], i) => ({ nome: PARADAS[i].nome.replace(/ \(.*\)/, "").replace("Avenida ", ""), hora: PARADAS[i].inicio, x, y, z })),
];

export function Maquete({
  secao,
  capa: textoCapa,
  trecho,
  momento,
  aoMudar,
}: {
  secao: RefObject<HTMLElement | null>;
  /** o texto da capa, que sobe e some conforme a rolagem */
  capa: RefObject<HTMLElement | null>;
  /** a etiqueta do trajeto, que anda junto com a câmera entre duas paradas */
  trecho: RefObject<HTMLElement | null>;
  momento: number;
  aoMudar: (momento: number, voando: boolean) => void;
}) {
  const tela = useRef<HTMLCanvasElement>(null);
  const pinos = useRef<Array<HTMLDivElement | null>>([]);
  const [estado, setEstado] = useState<"carregando" | "pronta" | "foto">("carregando");
  const avisar = useRef(aoMudar);
  avisar.current = aoMudar;

  useEffect(() => {
    const canvas = tela.current!;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cena: CenaMaquete | null = null;
    let vivo = true;
    let quadro = 0;
    let visivel = true;
    let ultimo = "";
    let saiu = "";
    /** metade da largura de cada nome, medida uma vez */
    const metades: number[] = [];
    let [l, a] = [canvas.clientWidth, canvas.clientHeight];
    const mouse = { x: 0, alvo: 0 };

    const alvoDaRolagem = () => {
      const r = secao.current!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - a))) * ULTIMO;
      return quieto ? Math.round(p) : p;
    };
    let p = alvoDaRolagem();

    /** diz ao React em que parada estamos; só quando muda */
    const informar = () => {
      const i = Math.min(ULTIMO - 1, Math.floor(p));
      const f = p - i;
      /* da capa ao hotel e do cruzeiro à noite não há trajeto para mostrar: o texto entra logo */
      const chega = i === 0 ? 0.3 : i === ULTIMO - 1 ? 0.45 : 0.66;
      const chave = f < Math.min(0.36, chega) ? `${i}|0` : f > chega ? `${i + 1}|0` : `${i + 1}|1`;
      /* direto no elemento: uma variável no palco refaria o estilo de tudo dentro dele a cada quadro */
      const saida = Math.min(0.3, p).toFixed(3);
      if (saida !== saiu && textoCapa.current) {
        saiu = saida;
        textoCapa.current.style.opacity = String(Math.max(0, 1 - Number(saida) * 3.6));
        textoCapa.current.style.transform = `translateY(${Number(saida) * -120}px)`;
      }
      if (chave === ultimo) return;
      ultimo = chave;
      const [m, v] = chave.split("|");
      avisar.current(Number(m), v === "1");
    };

    const ajustar = () => {
      [l, a] = [canvas.clientWidth, canvas.clientHeight];
      cena?.tamanho(l, a, dpr);
    };
    let dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.75 : 1.5);

    let antes = 0;
    let inicio = 0;
    let lentos = 0;
    let medidos = 0;
    const laco = (agora: number) => {
      quadro = requestAnimationFrame(laco);
      if (!visivel) return;
      const dt = Math.min(0.1, (agora - antes) / 1000 || 0.016);
      antes = agora;
      const alvo = alvoDaRolagem();
      p = quieto ? alvo : p + (alvo - p) * (1 - Math.exp(-dt * 6.5));
      if (Math.abs(alvo - p) < 0.0005) p = alvo;
      informar();
      if (!cena) return;

      /* aparelho lento: menos resolução e, se não bastar, sem sombra */
      if (agora - inicio > 3500 && medidos < 90) {
        medidos++;
        if (dt > 0.032) lentos++;
        if (medidos === 90 && lentos > 45) {
          if (dpr > 1) {
            dpr = 1;
            ajustar();
            medidos = lentos = 0;
          } else cena.economizar();
        }
      }

      const emPe = l / a < 0.9;
      /* celular baixo: a torre desce e encolhe para não encostar no texto */
      const baixo = emPe && a < 720 ? Math.max(0, 1 - p * 1.6) + Math.max(0, p - ULTIMO + 1) : 0;
      const q = quadroEm(p);
      const tempo = quieto ? 3 : Math.max(0, (agora - inicio) / 1000);
      const entrada = quieto ? 1 : suave(tempo / 3.4);
      const capa = Math.max(0, 1 - p * 1.6);
      const fim = Math.max(0, (p - ULTIMO + 0.6) / 0.6);
      mouse.x += (mouse.alvo - mouse.x) * (1 - Math.exp(-dt * 3));
      cena.quadro({
        ...q,
        vista: {
          ...q.vista,
          dist: q.vista.dist * (emPe ? 1.6 + 0.6 * baixo : l / a < 1.3 ? 1.25 : 1) * (1 + (1 - entrada) * 0.35 * capa),
          giro: q.vista.giro + (quieto ? 0 : Math.sin(tempo * 0.13) * 3) + mouse.x * 4 - (1 - entrada) * 26 * capa,
          desvioX: emPe ? 0.1 * Math.max(capa, fim) : 0.15 + (l / a < 1.45 ? 0.13 : 0.06) * capa + 0.1 * fim,
          desvioY: emPe ? -0.13 + 0.34 * Math.max(capa, fim) + (a < 600 ? 0.2 : 0.1) * baixo : 0.02,
        },
        rota: p < 0.02 && !quieto ? q.rota * suave((tempo - 1.3) / 3.2) : q.rota,
        tempo,
        subida: quieto ? 1 : Math.min(1, tempo / 2.8),
      });

      PINOS.forEach((pino, i) => {
        const el = pinos.current[i];
        if (!el) return;
        const t = cena!.naTela(pino.x, pino.y, pino.z);
        el.style.transform = `translate(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px)`;
        el.dataset.fora = String(!t.visivel);
        /* perto da beirada, o nome anda para dentro e não corta */
        const caixa = el.firstElementChild as HTMLElement;
        const m = (metades[i] ??= caixa.offsetWidth / 2) + 10;
        const dentro = Math.min(Math.max(t.x, m), l - m) - t.x;
        caixa.style.translate = `${t.visivel ? dentro.toFixed(1) : 0}px`;
      });
      if (trecho.current) {
        const t = cena.naTela(...cena.viajante());
        const m = trecho.current.textContent!.length > 14 ? 150 : 90; // "15 min de transporte público" é bem mais larga
        trecho.current.style.transform = `translate(${Math.min(l - m, Math.max(m, t.x)).toFixed(1)}px, ${Math.min(a - 60, Math.max(120, t.y)).toFixed(1)}px)`;
      }
    };
    quadro = requestAnimationFrame(laco);

    const semEspaco = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (semEspaco || !("DecompressionStream" in window)) setEstado("foto");
    else
      Promise.all([import("./cena"), import("./dados").then((d) => d.carregarCidade())])
        .then(([{ criarCena }, cidade]) => (vivo ? criarCena(canvas, cidade, window.innerWidth < 768) : null))
        .then((pronta) => {
          if (!pronta) return;
          if (!vivo) return pronta.destruir();
          cena = pronta;
          ajustar();
          /* quem já rolou a página não espera a cidade brotar */
          inicio = performance.now() - (p > 0.3 ? 6000 : 0);
          setEstado("pronta");
        })
        .catch(() => vivo && setEstado("foto"));

    const tamanho = new ResizeObserver(ajustar);
    tamanho.observe(canvas);
    const olho = new IntersectionObserver(([e]) => (visivel = e.isIntersecting), { rootMargin: "80px" });
    olho.observe(canvas);
    const mexeu = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !quieto) mouse.alvo = (e.clientX / window.innerWidth - 0.5) * 2;
    };
    window.addEventListener("pointermove", mexeu, { passive: true });
    const perdeu = (e: Event) => {
      e.preventDefault();
      setEstado("foto");
    };
    canvas.addEventListener("webglcontextlost", perdeu);

    return () => {
      vivo = false;
      cancelAnimationFrame(quadro);
      tamanho.disconnect();
      olho.disconnect();
      window.removeEventListener("pointermove", mexeu);
      canvas.removeEventListener("webglcontextlost", perdeu);
      cena?.destruir();
    };
  }, [secao, textoCapa, trecho]);

  return (
    <div className="absolute inset-0">
      {estado === "foto" && <img src={noite} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <canvas ref={tela} aria-hidden className={cn("absolute inset-0 h-full w-full transition-opacity duration-700", estado === "pronta" ? "opacity-100" : "opacity-0")} />
      {estado === "pronta" && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {PINOS.map((pino, i) => {
            const naCapa = momento === 0 && (i === 1 || i === 4);
            const noFim = momento === ULTIMO && (i === 1 || i === 4 || i === 6);
            const aqui = momento === i + 1;
            const passou = momento > i + 1 && momento < ULTIMO && i !== 2;
            return (
              <div
                key={pino.nome}
                ref={(el) => {
                  pinos.current[i] = el;
                }}
                className="pino"
                data-modo={aqui ? "aqui" : naCapa || noFim ? "nome" : passou ? "ponto" : "oculto"}
              >
                <span className="pino-caixa">
                  {pino.hora && <b className="num">{pino.hora}</b>}
                  <span>{pino.nome}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
