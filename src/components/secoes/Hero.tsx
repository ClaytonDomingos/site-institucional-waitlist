import { useState } from "react";
import { BedDouble } from "lucide-react";
import { EXEMPLO } from "@/conteudo/exemplo-paris";
import { DESTINOS, TOTAL_VERIFICADAS, textoGratis } from "@/conteudo/site";
import { VIDEOS } from "@/conteudo/videos";
import { distancia } from "@/lib/texto";
import { cn, num } from "@/lib/format";
import { Button, Frame } from "@/components/ui";
import { Container } from "@/components/base";
import { MapaExemplo } from "@/components/MapaExemplo";
import { VideoApp } from "@/components/VideoApp";
import { irParaCadastro } from "@/lib/app";
import { usePrecos } from "@/lib/precos";

/* Hero: a promessa numa frase, um botão só e, embaixo, a prova: o vídeo do app
   e o mapa real do roteiro de exemplo de Paris, partindo do hotel. Fecha com
   os números da curadoria. Pouco texto de propósito: quem explica é o vídeo. */

const NUMEROS = [
  { v: "25 anos", l: "de experiência em turismo" },
  { v: num(TOTAL_VERIFICADAS), l: "atrações conferidas uma a uma" },
  { v: num(DESTINOS.length), l: "cidades verificadas" },
  { v: "Mundo todo", l: "roteiro em qualquer cidade" },
];

export function Hero() {
  const { roteirosGratis } = usePrecos();
  const [dia, setDia] = useState<number | "todos">(1);
  const [altura] = useState(() => (window.innerWidth < 640 ? 300 : 378));
  const diaSel = dia === "todos" ? null : EXEMPLO.dias[dia - 1];

  return (
    <section className="relative overflow-hidden border-b border-line">
      {/* luz suave no alto, sem padrão nenhum */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px]"
        style={{ background: "radial-gradient(ellipse 60% 100% at 50% 0%, var(--surface-3), transparent 75%)" }}
      />

      <Container className="relative pt-12 pb-12 sm:pt-20 sm:pb-16">
        <div className="mx-auto flex max-w-3xl animate-fade-up flex-col items-center text-center">
          <h1 className="text-[42px] leading-[46px] font-semibold text-balance text-fg sm:text-[60px] sm:leading-[64px] lg:text-[68px] lg:leading-[72px]">
            Sua viagem planejada <span className="text-muted">em minutos</span>
          </h1>
          <p className="mt-5 max-w-xl text-headline font-normal text-balance text-muted">Diga para onde vai e receba o roteiro de cada dia, com mapa e horários.</p>
          <div className="mt-7 w-full sm:w-auto [&_button]:h-12 [&_button]:px-6">
            <Button variant="primary" size="lg" onClick={irParaCadastro} className="max-sm:w-full">
              Criar meu roteiro grátis
            </Button>
          </div>
          <p className="mt-3 text-body-2 text-muted">{textoGratis(roteirosGratis)}, sem cartão de crédito</p>
        </div>

        <div className="mt-10 grid animate-fade-up grid-cols-1 gap-3 sm:mt-14 lg:grid-cols-[372px_minmax(0,1fr)] lg:gap-4" style={{ animationDelay: "120ms" }}>
          <VideoApp {...VIDEOS.visaoGeral} className="mx-auto w-full max-w-[372px]" />

          <Frame
            title={EXEMPLO.titulo.split(":")[0]}
            subtitle="Um roteiro de exemplo. Toque nos dias."
            padded={false}
            className="min-w-0 shadow-dialog"
            footer={
              <span className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="size-4 shrink-0" /> Sai e volta para o hotel
                </span>
                {diaSel && (
                  <span className="num">
                    Dia {diaSel.numero}: {diaSel.tema}, {distancia(diaSel.distanciaKm)}
                  </span>
                )}
              </span>
            }
          >
            <div className="flex gap-1.5 overflow-x-auto scroll-none border-b border-line p-2" role="tablist" aria-label="Dia do roteiro">
              {(["todos", ...EXEMPLO.dias.map((d) => d.numero)] as Array<number | "todos">).map((d) => {
                const ativo = dia === d;
                return (
                  <button
                    key={String(d)}
                    type="button"
                    role="tab"
                    aria-selected={ativo}
                    onClick={() => setDia(d)}
                    className={cn(
                      "focus-ring inline-flex h-8 shrink-0 items-center gap-1.5 rounded-tile border px-2.5 text-body-2 font-medium whitespace-nowrap transition-colors",
                      ativo ? "border-primary bg-primary text-primary-fg" : "border-line bg-control text-muted hover:text-fg",
                    )}
                  >
                    {d !== "todos" && <span className="size-2 rounded-full" style={{ background: EXEMPLO.dias[d - 1].cor }} />}
                    {d === "todos" ? "Todos os dias" : `Dia ${d}`}
                  </button>
                );
              })}
            </div>
            <div className="p-1.5">
              <MapaExemplo dia={dia} altura={altura} />
            </div>
          </Frame>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 sm:mt-14 lg:grid-cols-4">
          {NUMEROS.map((n) => (
            <div key={n.l} className="flex flex-col-reverse justify-end border-l border-line pl-4">
              <dt className="text-body-2 text-muted">{n.l}</dt>
              <dd className="text-title-2 font-semibold text-fg num">{n.v}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
