import { economiaAnual, planosViajante, textoGratisCompleto } from "@/conteudo/site";
import { PricingCard } from "@/components/ui";
import { Container, TituloSecao, rolarPara } from "@/components/base";
import { irParaCadastro } from "@/lib/app";
import { usePrecos } from "@/lib/precos";

/* Planos do viajante, com o preço definido no painel do app. Todos os botões levam ao cadastro:
   quem chega ganha os roteiros grátis antes de pagar, e a compra é feita dentro do app. */

export function Planos() {
  const precos = usePrecos();
  return (
    <section id="planos" className="border-t border-line py-14 sm:py-20">
      <Container>
        <TituloSecao
          titulo="Comece grátis. Pague só se gostar."
          subtitulo={`Todo cadastro ganha ${textoGratisCompleto(precos.roteirosGratis)}. Você só escolhe um plano depois.`}
        />
        <div className="mt-10 grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-4 max-sm:[&_button]:h-11">
          {planosViajante(precos).map((p) => (
            <PricingCard
              key={p.id}
              name={p.nome}
              price={p.preco}
              period={p.periodo}
              description={p.descricao}
              features={p.recursos}
              highlighted={p.destaque}
              badge={`Economize ${economiaAnual(precos)}%`}
              cta="Começar grátis"
              onSelect={irParaCadastro}
            />
          ))}
        </div>
        <p className="mt-6 text-body-2 text-muted">
          Pagamento seguro pela Stripe. Assinatura no cartão, sem multa para cancelar. Tem uma agência?{" "}
          <button type="button" onClick={() => rolarPara("agencias")} className="focus-ring rounded-badge text-fg underline underline-offset-4">
            Veja o plano sob medida
          </button>
          .
        </p>
      </Container>
    </section>
  );
}
