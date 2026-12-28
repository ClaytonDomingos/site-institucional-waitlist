import { useState } from "react";
import { DESTINOS, TOTAL_VERIFICADAS } from "@/conteudo/site";
import { cn, num } from "@/lib/format";
import { Chamada, Container } from "@/components/base";

/* As cidades verificadas em letra grande; a foto da escolhida toma a tela toda.
   As fotos entram uma vez e ficam: trocar de cidade não pisca. */

export function Destinos() {
  const [atual, setAtual] = useState(0);
  const [vistas, setVistas] = useState<number[]>([0]);
  const escolher = (i: number) => {
    setAtual(i);
    setVistas((v) => (v.includes(i) ? v : [...v, i]));
  };
  const cidade = DESTINOS[atual];

  return (
    <section id="destinos" className="noite relative isolate overflow-hidden bg-azul">
      <div aria-hidden className="absolute inset-0 -z-10">
        {vistas.map((i) => (
          <img
            key={DESTINOS[i].id}
            src={DESTINOS[i].capa.replace("w=800", "w=1800")}
            alt=""
            loading="lazy"
            className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", i === atual ? "opacity-100" : "opacity-0")}
          />
        ))}
        <div className="veu absolute inset-0" />
      </div>

      <Container className="grid min-h-svh grid-cols-1 content-center gap-12 py-24 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
        <div>
          <h2 className="titulo-secao max-w-3xl">Qualquer cidade do mundo</h2>
          <p className="mt-4 max-w-2xl text-[18px] leading-[27px] text-white/90 sm:text-[20px] sm:leading-[30px]">
            Nestas {DESTINOS.length}, nosso especialista conferiu {num(TOTAL_VERIFICADAS)} atrações, uma a uma.
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-0.5 sm:mt-10 sm:gap-x-9">
            {DESTINOS.map((d, i) => (
              <li key={d.id}>
                <button
                  type="button"
                  aria-pressed={i === atual}
                  onClick={() => escolher(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && escolher(i)}
                  onFocus={() => escolher(i)}
                  className={cn(
                    "foco py-1.5 font-display text-[30px] leading-[36px] font-extrabold transition-colors duration-200 sm:text-[46px] sm:leading-[54px]",
                    i === atual ? "text-laranja" : "text-white/75 hover:text-white",
                  )}
                >
                  {d.nome}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[20px] bg-white p-6 text-azul">
          <p className="font-display text-[72px] leading-[68px] font-extrabold num">{cidade.verificadas}</p>
          <p className="mt-2 text-[17px] leading-[25px]">
            atrações conferidas em <b className="font-semibold">{cidade.nome}</b>: lugar, horário, ingresso e uma dica de quem conhece.
          </p>
          <p className="mt-3 text-[15px] leading-[22px] text-[#4b4670]">Sua cidade não está aqui? O roteiro sai do mesmo jeito.</p>
          <Chamada texto="Montar meu roteiro" cor="azul" className="mt-5 w-full" />
        </div>
      </Container>
    </section>
  );
}
