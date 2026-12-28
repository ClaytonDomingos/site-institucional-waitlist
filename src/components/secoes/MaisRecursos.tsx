import { MapPinned, Printer, SlidersHorizontal, Smartphone, UsersRound, Wallet, type LucideIcon } from "lucide-react";
import { RECURSOS, type IdRecurso } from "@/conteudo/site";
import { Container, TituloSecao } from "@/components/base";

const ICONE: Record<IdRecurso, LucideIcon> = {
  pdf: Printer,
  offline: Smartphone,
  compartilhar: UsersRound,
  cidades: MapPinned,
  ritmo: SlidersHorizontal,
  gastos: Wallet,
};

export function MaisRecursos() {
  return (
    <section className="border-t border-line py-14 sm:py-20">
      <Container>
        <TituloSecao titulo="Tudo isso já vem no roteiro grátis" />
        <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {RECURSOS.map((r) => {
            const Icone = ICONE[r.id];
            return (
              <li key={r.id} className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-tile border border-line bg-surface-2 text-fg shadow-xs">
                  <Icone className="size-4" aria-hidden />
                </span>
                <span>
                  <span className="block text-body font-semibold text-fg">{r.titulo}</span>
                  <span className="mt-0.5 block text-body text-muted">{r.texto}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
