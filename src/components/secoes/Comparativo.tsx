import { useEffect, useRef, useState } from "react";
import { COMPARATIVO, MARCA } from "@/conteudo/site";
import { cn } from "@/lib/format";
import { Container } from "@/components/base";

/* Planejar sozinho x com o app: cada dor é riscada quando a linha chega ao meio
   da tela, e a resposta fica acesa ao lado. */

export function Comparativo() {
  return (
    <section className="bg-white py-20 sm:py-28 lg:py-36">
      <Container>
        <h2 className="titulo-secao max-w-4xl text-azul">Menos planilha, mais viagem</h2>
        <ul className="mt-12 border-t-2 border-azul sm:mt-16">
          {COMPARATIVO.map((c) => (
            <Linha key={c.antes} {...c} />
          ))}
        </ul>
      </Container>
    </section>
  );
}

function Linha({ antes, depois }: (typeof COMPARATIVO)[number]) {
  const ref = useRef<HTMLLIElement>(null);
  const [riscado, setRiscado] = useState(false);
  useEffect(() => {
    const olho = new IntersectionObserver(([e]) => e.isIntersecting && setRiscado(true), { rootMargin: "0px 0px -35% 0px" });
    olho.observe(ref.current!);
    return () => olho.disconnect();
  }, []);
  return (
    <li ref={ref} className="grid grid-cols-1 gap-x-12 gap-y-2 border-b border-azul/15 py-6 sm:py-8 lg:grid-cols-2 lg:items-center">
      <p className="text-[19px] leading-[28px] sm:text-[24px] sm:leading-[34px]">
        <span className="sr-only">Planejando sozinho: </span>
        <span className={cn("risco text-[#5a5480]", riscado && "risco-feito")}>{antes}</span>
      </p>
      <p className="font-display text-[24px] leading-[29px] font-bold text-azul sm:text-[34px] sm:leading-[39px]">
        <span className="sr-only">Com o {MARCA}: </span>
        {depois}
      </p>
    </li>
  );
}
