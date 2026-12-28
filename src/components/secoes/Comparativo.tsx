import { ArrowRight, Check, X } from "lucide-react";
import { COMPARATIVO, MARCA } from "@/conteudo/site";
import { Button } from "@/components/ui";
import { Container, TituloSecao } from "@/components/base";
import { irParaCadastro } from "@/lib/app";

/* Planejar sozinho x com o app, par a par: cada linha responde a uma dor. */

export function Comparativo() {
  return (
    <section className="border-y border-line bg-surface py-14 sm:py-20">
      <Container className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <TituloSecao titulo="Menos planilha, mais viagem" subtitulo="O trabalho chato fica com a gente. A parte boa continua sendo sua." />
          <div className="mt-7 [&_button]:h-11 [&_button]:px-5">
            <Button variant="primary" size="lg" onClick={irParaCadastro} iconRight={<ArrowRight className="size-4" />} className="max-sm:w-full">
              Criar meu roteiro grátis
            </Button>
          </div>
        </div>

        <div className="overflow-hidden rounded-card border border-line bg-card shadow-card lg:col-span-8">
          <div className="hidden grid-cols-2 border-b border-line text-body font-semibold sm:grid" aria-hidden>
            <p className="px-5 py-3.5 text-muted">Planejando sozinho</p>
            <p className="border-l border-line px-5 py-3.5 text-fg">Com o {MARCA}</p>
          </div>
          <ul className="divide-y divide-line">
            {COMPARATIVO.map((c) => (
              <li key={c.antes} className="grid grid-cols-1 text-body max-sm:gap-2 max-sm:p-4 sm:grid-cols-2">
                <p className="flex items-start gap-2.5 text-muted sm:px-5 sm:py-4">
                  <X className="mt-0.5 size-4 shrink-0 text-faint" aria-hidden />
                  <span>
                    <span className="sr-only">Planejando sozinho: </span>
                    {c.antes}
                  </span>
                </p>
                <p className="flex items-start gap-2.5 font-medium text-fg sm:border-l sm:border-line sm:px-5 sm:py-4">
                  <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    <span className="sr-only">Com o {MARCA}: </span>
                    {c.depois}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
