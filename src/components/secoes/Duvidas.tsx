import { Plus } from "lucide-react";
import { EMPRESA, duvidas } from "@/conteudo/site";
import { Container } from "@/components/base";
import { useEmailContato } from "@/lib/email-contato";
import { usePrecos } from "@/lib/precos";

/* Dúvidas frequentes (o conteúdo fica em conteudo/site.ts). <details> com o mesmo name: abre uma por vez. */

export function Duvidas() {
  const email = useEmailContato();
  return (
    <section id="duvidas" className="bg-gelo py-20 text-azul sm:py-28">
      <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="titulo-secao">Dúvidas</h2>
          <p className="mt-4 text-[17px] leading-[26px] text-[#4b4670]">
            Não achou a resposta? Escreva para{" "}
            <a href={`mailto:${email}`} className="sublinhado foco text-azul">
              {email}
            </a>
          </p>
        </div>
        <div className="border-t-2 border-azul">
          {duvidas(usePrecos()).map((p, i) => (
            <details key={p.id} name="duvidas" open={i === 0} className="group border-b border-azul/20">
              <summary className="foco flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-[20px] leading-[26px] font-bold sm:text-[24px] sm:leading-[30px] [&::-webkit-details-marker]:hidden">
                {p.q}
                <Plus className="size-6 shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-2xl pb-6 text-[17px] leading-[27px] text-[#4b4670]">{p.a.replace(EMPRESA.email, email)}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
