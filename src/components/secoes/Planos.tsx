import { Check } from "lucide-react";
import { RECURSOS, URL_CADASTRO, economiaAnual, planosPagos } from "@/conteudo/site";
import { Chamada, Container, rolarPara } from "@/components/base";
import { usePrecos } from "@/lib/precos";

/* O grátis é o herói: um bloco laranja com tudo o que já vem nele. Os planos pagos
   ficam ao lado, em linhas, só com o que cada um acrescenta. Os preços vêm do painel
   do app, e todos os botões levam ao cadastro: a compra é feita dentro do app. */

export function Planos() {
  const precos = usePrecos();
  const n = precos.roteirosGratis;
  return (
    <section id="planos" className="noite bg-azul py-20 sm:py-28 lg:py-32">
      <Container>
        <h2 className="titulo-secao max-w-4xl">Comece grátis. Pague só se gostar.</h2>
        <div className="mt-12 grid grid-cols-1 gap-5 sm:mt-16 lg:grid-cols-2">
          <div className="flex flex-col rounded-[24px] bg-laranja p-6 text-azul sm:p-10">
            <p className="flex items-end gap-4">
              <span className="font-display text-[132px] leading-[0.78] font-black num sm:text-[190px]">{n}</span>
              <span className="pb-0.5 font-display text-[30px] leading-[32px] font-extrabold sm:text-[42px] sm:leading-[44px]">
                {n === 1 ? "roteiro" : "roteiros"}
                <br />
                grátis
              </span>
            </p>
            <p className="mt-6 text-[18px] leading-[27px]">No cadastro, sem cartão e sem cobrança automática. Já vem com:</p>
            <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {RECURSOS.map((r) => (
                <li key={r.titulo} className="flex gap-3">
                  <Check className="mt-0.5 size-5 shrink-0" strokeWidth={3} aria-hidden />
                  <span className="text-[16px] leading-[23px]">
                    <b className="block font-semibold">{r.titulo}</b>
                    {r.texto}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Chamada cor="azul" className="w-full" />
            </div>
          </div>

          <ul className="grid gap-5">
            {planosPagos(precos).map((p) => (
              <li key={p.id} className="flex flex-col justify-between gap-5 rounded-[24px] bg-white p-6 text-azul sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                  <div>
                    <h3 className="font-display text-[24px] leading-[29px] font-bold">{p.nome}</h3>
                    <p className="mt-1 text-[16px] leading-[23px] text-[#4b4670]">{p.descricao}</p>
                  </div>
                  <p className="whitespace-nowrap">
                    <span className="font-display text-[34px] leading-[36px] font-extrabold num">{p.preco}</span>
                    <span className="text-[16px] text-[#4b4670]"> {p.periodo}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
                  <p className="max-w-md text-[16px] leading-[24px]">{p.recursos}</p>
                  {p.id === "anual" && <span className="rounded-[10px] bg-laranja px-3 py-1.5 text-[15px] font-semibold">Economize {economiaAnual(precos)}%</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-8 max-w-3xl text-[16px] leading-[25px] text-white/85">
          Você escolhe o plano <a href={URL_CADASTRO} className="sublinhado foco">dentro do app</a>, com pagamento seguro pela Stripe. Cancele quando quiser, sem multa. Tem uma agência?{" "}
          <button type="button" onClick={() => rolarPara("agencias")} className="sublinhado foco">
            Veja o plano sob medida
          </button>
          .
        </p>
      </Container>
    </section>
  );
}
