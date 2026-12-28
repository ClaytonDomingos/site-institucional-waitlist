import type { ReactNode } from "react";
import { BusFront, Compass, Landmark, MapPin, Ticket, Wallet, type LucideIcon } from "lucide-react";
import { ASSISTENTE, INGRESSOS, type Destaque } from "@/conteudo/site";
import { VIDEOS } from "@/conteudo/videos";
import { cn } from "@/lib/format";
import { Container, TituloSecao } from "@/components/base";
import { VideoApp } from "@/components/VideoApp";

/* Os dois destaques com vídeo: ingressos de parceiros e a assistente que reconhece a foto. */

function ComVideo({ id, conteudo, icones, video, invertido }: { id: string; conteudo: Destaque; icones: LucideIcon[]; video: ReactNode; invertido?: boolean }) {
  return (
    <section id={id} className="scroll-mt-14 py-14 sm:scroll-mt-16 sm:py-20">
      <Container className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={cn(invertido && "lg:order-2")}>
          <TituloSecao titulo={conteudo.titulo} subtitulo={conteudo.texto} />
          <ul className="mt-7 space-y-4">
            {conteudo.itens.map((item, i) => {
              const Icone = icones[i];
              return (
                <li key={item.titulo} className="flex items-start gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-tile border border-line bg-surface-2 text-fg shadow-xs">
                    <Icone className="size-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-body font-semibold text-fg">{item.titulo}</span>
                    <span className="mt-0.5 block text-body text-muted">{item.texto}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 max-w-lg text-body-2 text-muted">{conteudo.nota}</p>
        </div>
        <div className="flex justify-center rounded-card border border-line bg-surface px-4 py-8 sm:py-10">{video}</div>
      </Container>
    </section>
  );
}

export const Ingressos = () => (
  <ComVideo id="ingressos" conteudo={INGRESSOS} icones={[Ticket, Compass, BusFront]} video={<VideoApp {...VIDEOS.ingressos} className="w-full max-w-[340px]" />} />
);

export const Assistente = () => (
  <ComVideo id="assistente" conteudo={ASSISTENTE} icones={[Landmark, MapPin, Wallet]} video={<VideoApp {...VIDEOS.assistente} className="w-full max-w-[340px]" />} invertido />
);
