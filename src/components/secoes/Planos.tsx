import { useState } from "react";
import { Check, MessageCircle } from "lucide-react";
import { PLANO_AGENCIA, TEXTO_GRATIS_COMPLETO, planosViajante } from "@/conteudo/site";
import type { Perfil } from "@/conteudo/lista-espera";
import { Button, PricingCard, Segmented } from "@/components/ui";
import { Container, TituloSecao } from "@/components/base";
import { abrirContatoAgencia } from "@/lib/contato-agencia";
import { usePrecos } from "@/lib/precos";
import { irParaLista } from "@/lib/rota-lista";

/* Planos: os do viajante com o preço definido no painel do app e o de agência, que é sob medida
   e por isso leva ao contato no lugar do preço. */

export function Planos() {
  const precos = usePrecos();
  const [publico, setPublico] = useState<Perfil>("viajante");

  return (
    <section id="planos" className="border-t border-line py-14 sm:py-20">
      <Container>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <TituloSecao
            titulo={publico === "viajante" ? "Comece grátis. Pague só se gostar." : "Um plano do tamanho da sua agência"}
            subtitulo={
              publico === "viajante"
                ? `Todo cadastro ganha ${TEXTO_GRATIS_COMPLETO}, sem cartão. Depois, escolha o que combina com o tanto que você viaja.`
                : "Agência não tem preço de tabela. Conte como a sua trabalha e montamos a proposta."
            }
          />
          <Segmented
            label="Planos para"
            value={publico}
            onChange={setPublico}
            options={[
              { value: "viajante", label: "Para viajantes" },
              { value: "agencia", label: "Para agências" },
            ]}
            className="shrink-0 self-start sm:self-auto"
          />
        </div>

        {publico === "viajante" ? (
          <div className="mt-10 grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-3 max-sm:[&_button]:h-11">
            {planosViajante(precos).map((p) => (
              <PricingCard
                key={p.id}
                name={p.nome}
                price={p.preco}
                period={p.periodo}
                description={p.descricao}
                features={p.recursos}
                highlighted={p.destaque}
                badge="Melhor custo"
                cta="Entrar na lista"
                onSelect={() => irParaLista({ perfil: "viajante" })}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 rounded-card border border-line bg-card p-6 shadow-card sm:p-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p className="text-body-2 font-medium text-muted">Para agências de viagens</p>
              <p className="mt-1 text-title-1 font-semibold text-fg">{PLANO_AGENCIA.nome}</p>
              <p className="mt-2 text-body text-muted">{PLANO_AGENCIA.descricao}</p>
              <div className="mt-6 [&_button]:h-11 [&_button]:px-5">
                <Button variant="primary" size="lg" icon={<MessageCircle className="size-4" />} onClick={abrirContatoAgencia} className="max-sm:w-full">
                  Falar com a gente
                </Button>
              </div>
              <p className="mt-3 text-body-2 text-muted">A gente responde em até 1 dia útil.</p>
            </div>
            <ul className="grid grid-cols-1 content-start gap-x-6 gap-y-3 sm:grid-cols-2 lg:col-span-7">
              {PLANO_AGENCIA.recursos.map((r) => (
                <li key={r} className="flex items-start gap-2 text-body text-fg">
                  <Check className="mt-0.5 size-4 shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
