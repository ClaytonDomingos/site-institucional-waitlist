import { useState } from "react";
import { ASSISTENTE, INGRESSOS, VISAO_GERAL, type Destaque } from "@/conteudo/site";
import { VIDEOS } from "@/conteudo/videos";
import { cn } from "@/lib/format";
import { Container } from "@/components/base";
import { VideoApp } from "@/components/VideoApp";

/* Os três vídeos do cliente num palco laranja: um na frente, os outros dois
   esperando atrás. Quem escolhe é o título ao lado (ou o próprio vídeo). */

const CENAS: Array<Destaque & { video: (typeof VIDEOS)[keyof typeof VIDEOS] }> = [
  { ...VISAO_GERAL, video: VIDEOS.visaoGeral },
  { ...INGRESSOS, video: VIDEOS.ingressos },
  { ...ASSISTENTE, video: VIDEOS.assistente },
];

export function VejaOApp() {
  const [atual, setAtual] = useState(0);
  return (
    <section id="como-funciona" className="overflow-hidden bg-laranja py-20 text-azul sm:py-28">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
        <div>
          <h2 className="titulo-secao">Veja o app trabalhar</h2>
          <div className="mt-9 border-t-2 border-azul sm:mt-12">
            {CENAS.map((c, i) => {
              const aberto = i === atual;
              return (
                <div key={c.titulo} className="border-b border-azul/25">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={aberto}
                      aria-controls={`cena-${i}`}
                      onClick={() => setAtual(i)}
                      className={cn(
                        "foco flex w-full items-center justify-between gap-4 py-5 text-left font-display text-[24px] leading-[29px] font-bold transition-colors sm:text-[30px] sm:leading-[35px]",
                        !aberto && "text-azul/70 hover:text-azul",
                      )}
                    >
                      {c.titulo}
                    </button>
                  </h3>
                  <div id={`cena-${i}`} className={cn("dobra", aberto && "dobra-aberta")} inert={!aberto}>
                    <div className="min-h-0 overflow-hidden">
                      <p className="max-w-lg text-[18px] leading-[27px]">{c.texto}</p>
                      <p className="mt-3 max-w-lg pb-6 text-[15px] leading-[22px] text-azul/85">{c.nota}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="palco-videos">
          {CENAS.map((c, i) => {
            const lugar = (i - atual + CENAS.length) % CENAS.length;
            return (
              <div key={c.titulo} className="video-carta" data-lugar={lugar}>
                <VideoApp {...c.video} ativo={lugar === 0} />
                {lugar !== 0 && <button type="button" tabIndex={-1} aria-hidden className="absolute inset-0 cursor-pointer" onClick={() => setAtual(i)} />}
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
