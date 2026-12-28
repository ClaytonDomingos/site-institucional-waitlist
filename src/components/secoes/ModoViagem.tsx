import { useLayoutEffect, useRef, useState } from "react";
import { CloudRain, Hourglass, MoveVertical, type LucideIcon } from "lucide-react";
import { EXEMPLO } from "@/conteudo/exemplo-paris";
import { IMPREVISTOS, MODO_VIAGEM, type IdImprevisto } from "@/conteudo/site";
import { cn } from "@/lib/format";
import { Container } from "@/components/base";

/* ---------------------------------------------------------------------------
   O modo viagem para experimentar: a pessoa escolhe um imprevisto e vê o dia se
   refazer. As linhas deslizam para o lugar novo (FLIP: mede antes, mede depois).
   Os horários do dia base são os do exemplo; cada imprevisto traz os dele.
--------------------------------------------------------------------------- */

const ICONE: Record<IdImprevisto, LucideIcon> = { chuva: CloudRain, tempo: Hourglass, ordem: MoveVertical };
const BASE = EXEMPLO.dias[0].paradas.map((p) => ({ nome: p.nome.replace(/ \(.*\)/, "").replace("Avenida ", ""), hora: p.inicio, mudou: false, outroDia: false }));

export function ModoViagem() {
  const [qual, setQual] = useState<IdImprevisto | null>(null);
  const lista = useRef<HTMLUListElement>(null);
  const antes = useRef(new Map<string, number>());

  const imprevisto = IMPREVISTOS.find((i) => i.id === qual);
  const linhas = imprevisto
    ? imprevisto.dia.map(({ nome, hora }) => {
        const base = BASE.find((b) => b.nome === nome)!;
        return { nome, hora, mudou: base.hora !== hora, outroDia: !hora };
      })
    : BASE;

  const escolher = (id: IdImprevisto) => {
    lista.current?.querySelectorAll<HTMLElement>("li").forEach((li) => antes.current.set(li.dataset.nome!, li.offsetTop));
    setQual((q) => (q === id ? null : id));
  };

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lista.current?.querySelectorAll<HTMLElement>("li").forEach((li) => {
      const d = (antes.current.get(li.dataset.nome!) ?? li.offsetTop) - li.offsetTop;
      if (d) li.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    });
  }, [qual]);

  return (
    <section id="modo-viagem" className="bg-gelo py-20 text-azul sm:py-28 lg:py-32">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="titulo-secao">{MODO_VIAGEM.titulo}</h2>
          <p className="mt-5 max-w-lg text-[18px] leading-[27px] text-[#4b4670] sm:text-[20px] sm:leading-[30px]">{MODO_VIAGEM.texto}</p>
          <div className="mt-8 flex flex-col gap-3" role="group" aria-label="Escolha um imprevisto">
            {IMPREVISTOS.map((i) => {
              const Icone = ICONE[i.id];
              const ativo = i.id === qual;
              return (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={ativo}
                  onClick={() => escolher(i.id)}
                  className={cn(
                    "foco flex min-h-16 items-center gap-4 rounded-[16px] px-5 py-3 text-left font-display text-[20px] leading-[25px] font-bold transition-[background-color,color,transform] duration-200 active:scale-[0.985]",
                    ativo ? "bg-azul text-white" : "bg-white text-azul hover:bg-laranja",
                  )}
                >
                  <Icone className={cn("size-6 shrink-0", ativo && "text-laranja")} aria-hidden />
                  {i.botao}
                </button>
              );
            })}
          </div>
          <p className="mt-6 text-[15px] leading-[22px] text-[#4b4670]">{MODO_VIAGEM.nota}</p>
        </div>

        <div className="rounded-[24px] bg-azul p-4 text-white sm:p-6">
          <p className="flex min-h-14 items-center px-2 pb-3 font-display text-[20px] leading-[25px] font-bold sm:text-[22px] sm:leading-[27px]" aria-live="polite">
            {imprevisto?.resultado ?? "Hoje em Paris, Dia 1"}
          </p>
          <ul ref={lista} className="space-y-2">
            {linhas.map((l) => (
              <li
                key={l.nome}
                data-nome={l.nome}
                className={cn(
                  "flex min-h-16 items-center gap-4 rounded-[14px] px-4 transition-colors duration-300 sm:px-5",
                  l.outroDia ? "bg-white/10 text-white" : l.mudou ? "bg-laranja text-azul" : "bg-white text-azul",
                )}
              >
                <span className="w-[76px] shrink-0 font-display text-[22px] font-extrabold num">{l.outroDia ? "Dia 4" : l.hora}</span>
                <span className="min-w-0 text-[17px] leading-[22px] font-medium">{l.nome}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
