import { useRef, useState } from "react";
import { ArrowDown, Footprints, TramFront } from "lucide-react";
import { EXEMPLO } from "@/conteudo/exemplo-paris";
import { fotoAtracao } from "@/conteudo/imagens";
import { ABERTURA, MOMENTOS, textoGratis } from "@/conteudo/site";
import { cn } from "@/lib/format";
import { usePrecos } from "@/lib/precos";
import { MODO_TRECHO, duracao } from "@/lib/texto";
import { Chamada, Container } from "@/components/base";
import { Maquete } from "@/components/maquete/Maquete";

/* ---------------------------------------------------------------------------
   A abertura é o produto: o Dia 1 do roteiro de Paris acontece na maquete
   conforme a pessoa rola. A capa, as sete paradas (com o que o app faz em cada
   uma) e a noite, com o convite. Os horários e trajetos vêm do exemplo.

   Alturas no celular: a barra do navegador some ao rolar e a tela cresce. O
   palco já nasce do tamanho maior (lvh), senão sobra um vão embaixo dele; o que
   se lê fica na parte visível (dvh).
--------------------------------------------------------------------------- */

const PARADAS = EXEMPLO.dias[0].paradas;
const FIM = MOMENTOS.length + 1;
/** quanto se rola de uma parada à outra, em alturas de tela */
const PASSO = 78;

const paraMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
const paraHora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const SAIDA = paraHora(paraMin(PARADAS[0].inicio) - (PARADAS[0].trecho?.min ?? 0));

const CARTOES = MOMENTOS.map((m, i) => {
  const p = i ? PARADAS[i - 1] : null;
  return { ...m, hora: p?.inicio ?? SAIDA, ate: p?.fim, foto: p?.foto, trecho: p?.trecho };
});

export function Abertura() {
  const secao = useRef<HTMLElement>(null);
  const capa = useRef<HTMLDivElement>(null);
  const trecho = useRef<HTMLDivElement>(null);
  const [{ momento, voando }, setOnde] = useState({ momento: 0, voando: false });
  const { roteirosGratis } = usePrecos();
  const indo = voando ? CARTOES[momento - 1]?.trecho : null;

  const irPara = (i: number) => {
    const s = secao.current!;
    window.scrollTo({ top: s.offsetTop + ((s.offsetHeight - s.firstElementChild!.clientHeight) * i) / FIM, behavior: "smooth" });
  };

  return (
    <section ref={secao} id="inicio" className="noite relative bg-[#0b0152]" style={{ height: `calc(${FIM * PASSO}svh + 100lvh)` }}>
      <div className="ceu sticky top-0 h-lvh min-h-dvh overflow-hidden">
        <Maquete secao={secao} capa={capa} trecho={trecho} momento={momento} aoMudar={(m, v) => setOnde({ momento: m, voando: v })} />

        {/* a etiqueta do trajeto, entre uma parada e outra */}
        <div ref={trecho} aria-hidden className="pointer-events-none absolute top-0 left-0">
          <span className={cn("etiqueta absolute -translate-x-1/2 -translate-y-[calc(100%+22px)] transition-opacity duration-200", indo ? "opacity-100" : "opacity-0")}>
            {indo?.modo === "a_pe" ? <Footprints className="size-5" /> : <TramFront className="size-5" />}
            {indo && `${duracao(indo.min)} ${MODO_TRECHO[indo.modo]}`}
          </span>
        </div>

        {/* capa */}
        <div ref={capa} className={cn("capa absolute inset-x-0 top-0 h-dvh", momento === 0 && !voando ? "" : "pointer-events-none")}>
          <Container className="flex h-full flex-col pt-24 sm:pt-32 lg:justify-center lg:pt-16">
            <div className="max-w-[min(100%,44rem)] lg:max-w-[52%]">
              <h1 className="titulo-capa">{ABERTURA.titulo}</h1>
              <p className="mt-5 max-w-md text-[17px] leading-[25px] text-white/90 sm:text-[21px] sm:leading-[30px]">{ABERTURA.texto}</p>
              <div className="mt-7 flex flex-col items-start gap-3 sm:mt-9 sm:flex-row sm:items-center sm:gap-5">
                <Chamada className="max-sm:w-full" />
                <span className="text-[15px] whitespace-nowrap text-white/85">{textoGratis(roteirosGratis)}, sem cartão</span>
              </div>
            </div>
          </Container>
          <p className="absolute inset-x-0 bottom-0 flex [@media(max-height:620px)]:hidden bg-linear-to-t from-[#0b0152] from-35% to-transparent pt-14 pb-5 items-center justify-center gap-2 text-[15px] font-medium text-white/90">
            Role e veja um dia em Paris acontecer
            <ArrowDown aria-hidden className="size-4" />
          </p>
        </div>

        {/* as paradas */}
        <ol className="pointer-events-none absolute inset-x-0 top-0 h-dvh">
          {CARTOES.map((c, i) => {
            const aqui = momento === i + 1 && !voando;
            return (
              <li key={c.titulo} aria-hidden={!aqui} className="pointer-events-none absolute inset-x-3 bottom-4 sm:inset-x-0 sm:bottom-24 lg:top-0 lg:bottom-0 lg:flex lg:items-center">
                <Container className="max-sm:px-0">
                  <div
                    className={cn(
                      "cartao-parada w-full sm:max-w-[400px]",
                      aqui ? "pointer-events-auto translate-y-0 opacity-100" : momento > i + 1 ? "-translate-y-5 opacity-0 max-sm:-translate-y-14" : "translate-y-5 opacity-0 max-sm:translate-y-14",
                    )}
                  >
                    {c.foto && <img src={fotoAtracao(c.foto, 800)} alt="" loading="lazy" className="max-sm:hidden aspect-[16/9] w-full object-cover" />}
                    <div className="p-5 sm:p-6">
                      <p className="flex items-baseline gap-2 text-azul">
                        <span className="hora num">{c.hora}</span>
                        {c.ate && <span className="text-[17px] font-medium text-[#5a5480] num">às {c.ate}</span>}
                      </p>
                      <h2 className="mt-1 font-display text-[24px] leading-[28px] font-bold text-azul sm:text-[28px] sm:leading-[32px]">{c.titulo}</h2>
                      <p className="mt-2 text-[16px] leading-[23px] text-[#4b4670] sm:text-[17px] sm:leading-[25px]">{c.texto}</p>
                    </div>
                  </div>
                </Container>
              </li>
            );
          })}
        </ol>

        {/* a noite: o convite */}
        <div
          className={cn("convite-noite absolute inset-0 transition-[opacity,transform] duration-500", momento === FIM && !voando ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0")}
          inert={momento !== FIM}
        >
          <Container className="flex h-full flex-col pt-24 sm:pt-32 lg:justify-center lg:pt-16">
            <div className="lg:max-w-[54%]">
              <h2 className="titulo-secao">
                {ABERTURA.fimTitulo.map((l) => (
                  <span key={l} className="block">
                    {l}{" "}
                  </span>
                ))}
              </h2>
              <p className="mt-4 max-w-md text-[18px] leading-[26px] text-white/85 sm:text-[20px] sm:leading-[29px]">{ABERTURA.fimTexto}</p>
              <Chamada className="mt-7 max-sm:w-full" />
            </div>
          </Container>
        </div>

        {/* a linha do dia: também leva direto a uma parada. No celular não cabe com as horas, e só pontos parecem um carrossel */}
        <nav
          aria-label="Horas do Dia 1"
          className={cn("absolute inset-x-0 top-[calc(100dvh-74px)] flex justify-center transition-opacity duration-300 max-sm:hidden", momento === 0 && !voando ? "pointer-events-none opacity-0" : "opacity-100")}
          inert={momento === 0}
        >
          <ol className="linha-do-dia">
            {CARTOES.map((c, i) => (
              <li key={c.titulo}>
                <button type="button" onClick={() => irPara(i + 1)} aria-label={`${c.hora}, ${c.titulo}`} aria-current={momento === i + 1 || undefined} data-feito={momento >= i + 1}>
                  <span className="num">{c.hora}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
