import { MapPinPlus, ShieldCheck } from "lucide-react";
import { DESTINOS } from "@/conteudo/site";
import { Badge, Button, Card, SafeImage } from "@/components/ui";
import { Container, TituloSecao } from "@/components/base";
import { irParaCadastro } from "@/lib/app";

/* O app aceita qualquer cidade; aqui, as verificadas, com a capa e o nº de atrações conferidas. */

export function Destinos() {
  return (
    <section id="destinos" className="border-t border-line bg-surface py-14 sm:py-20">
      <Container>
        <TituloSecao
          titulo="Qualquer cidade do mundo"
          subtitulo={`Nestas ${DESTINOS.length}, nosso especialista conferiu cada atração: localização, horário, ingresso e uma dica de quem conhece.`}
        />

        {/* no celular, uma fileira que rola para o lado */}
        <ul className="mt-8 grid gap-3 max-sm:-mx-4 max-sm:snap-x max-sm:scroll-px-4 max-sm:auto-cols-[44%] max-sm:grid-flow-col max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-2 max-sm:scroll-none sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {DESTINOS.map((d) => (
            <li key={d.id} className="min-w-0 snap-start">
              <Card padded={false} className="h-full overflow-hidden">
                <div className="relative">
                  <SafeImage src={d.capa} alt={`${d.nome}, ${d.pais}`} className="aspect-[4/3] w-full" />
                  {d.id === "paris" && (
                    <span className="absolute top-2 left-2">
                      <Badge tone="primary" variant="solid" size="sm">
                        Roteiro de exemplo
                      </Badge>
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-body font-semibold text-fg">{d.nome}</p>
                  <p className="truncate text-body-2 text-muted">{d.pais}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-caption font-medium text-blue-fg">
                    <ShieldCheck className="size-3.5 shrink-0" />
                    <span>
                      <span className="num">{d.verificadas}</span> atrações verificadas
                    </span>
                  </p>
                </div>
              </Card>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-col items-start gap-4 rounded-card border border-dashed border-line-strong p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-tile border border-line bg-surface-2 text-fg shadow-xs">
              <MapPinPlus className="size-4" />
            </span>
            <div>
              <p className="text-body font-semibold text-fg">Sua cidade não está aqui?</p>
              <p className="mt-0.5 text-body-2 text-muted">O roteiro sai do mesmo jeito, com lugares de fontes como o Google Maps e o OpenStreetMap.</p>
            </div>
          </div>
          <Button onClick={irParaCadastro} className="max-sm:h-10 max-sm:w-full">
            Montar meu roteiro
          </Button>
        </div>
      </Container>
    </section>
  );
}
