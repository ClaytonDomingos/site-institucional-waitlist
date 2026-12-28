import type { ReactNode } from "react";
import { PASSOS, type IdPasso } from "@/conteudo/site";
import { Container, TituloSecao } from "@/components/base";
import { MiniCompartilhar, MiniDia, MiniPersonalizado } from "@/components/MiniTelas";

/* Do cadastro ao roteiro no bolso, em 3 passos, cada um com a miniatura da tela. */

const TELA: Record<IdPasso, ReactNode> = {
  conte: <MiniPersonalizado />,
  receba: <MiniDia />,
  leve: <MiniCompartilhar />,
};

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="py-14 sm:py-20">
      <Container>
        <TituloSecao titulo="Do destino ao roteiro em 3 passos" />
        <ol className="mt-8 grid grid-cols-1 gap-10 sm:mt-10 lg:grid-cols-3 lg:gap-6">
          {PASSOS.map((p, i) => (
            <li key={p.id} className="flex flex-col">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-tile bg-primary text-body font-semibold text-primary-fg num">{i + 1}</span>
                <div>
                  <h3 className="text-title-3 font-semibold text-fg">{p.titulo}</h3>
                  <p className="mt-1 text-body text-muted">{p.texto}</p>
                </div>
              </div>
              <div className="mt-5 flex flex-1 items-start justify-center rounded-card border border-line bg-surface px-3 py-8">{TELA[p.id]}</div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
