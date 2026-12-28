import { ArrowRight } from "lucide-react";
import { IMG } from "@/conteudo/imagens";
import { textoGratis } from "@/conteudo/site";
import { irParaCadastro } from "@/lib/app";
import { usePrecos } from "@/lib/precos";
import { Button, SafeImage } from "@/components/ui";
import { Container, TituloSecao } from "@/components/base";

/* A chamada final (#comecar): criar a conta no app. */

export function Comecar() {
  const { roteirosGratis } = usePrecos();
  return (
    <section id="comecar" className="border-t border-line py-14 sm:py-20">
      <Container>
        <div className="grid grid-cols-1 overflow-hidden rounded-card border border-line bg-surface lg:grid-cols-2">
          <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-14">
            <TituloSecao titulo="Sua próxima viagem começa aqui" subtitulo="Conte para onde vai e veja o roteiro pronto antes de fechar a mala." />
            <div className="mt-7 w-full sm:w-auto [&_button]:h-12 [&_button]:px-6">
              <Button variant="primary" size="lg" onClick={irParaCadastro} iconRight={<ArrowRight className="size-4" />} className="max-sm:w-full">
                Criar meu roteiro grátis
              </Button>
            </div>
            <p className="mt-3 text-body-2 text-muted">{textoGratis(roteirosGratis)}, sem cartão de crédito</p>
          </div>
          <SafeImage src={IMG.viajantesComMapa} alt="Duas amigas escolhendo o caminho num mapa, numa rua europeia" className="aspect-[4/3] w-full max-lg:order-first" />
        </div>
      </Container>
    </section>
  );
}
