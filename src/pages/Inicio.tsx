import { Cabecalho } from "@/components/secoes/Cabecalho";
import { Hero } from "@/components/secoes/Hero";
import { ComoFunciona } from "@/components/secoes/ComoFunciona";
import { Comparativo } from "@/components/secoes/Comparativo";
import { Assistente, Ingressos } from "@/components/secoes/Destaques";
import { ModoViagem } from "@/components/secoes/ModoViagem";
import { MaisRecursos } from "@/components/secoes/MaisRecursos";
import { Destinos } from "@/components/secoes/Destinos";
import { Planos } from "@/components/secoes/Planos";
import { Agencias } from "@/components/secoes/Agencias";
import { Duvidas } from "@/components/secoes/Duvidas";
import { Comecar } from "@/components/secoes/Comecar";
import { Rodape } from "@/components/secoes/Rodape";

/* ---------------------------------------------------------------------------
   O site é uma página só, na ordem da venda: a promessa com a prova (vídeo e
   mapa), como funciona, por que vale a pena, o que surpreende (ingressos, modo
   viagem, assistente), o que já é grátis, onde funciona, quanto custa,
   agências, dúvidas e o convite final.
--------------------------------------------------------------------------- */

export function Inicio() {
  return (
    <div className="min-h-full bg-bg">
      <Cabecalho />
      <main>
        <Hero />
        <ComoFunciona />
        <Comparativo />
        <Ingressos />
        <ModoViagem />
        <Assistente />
        <MaisRecursos />
        <Destinos />
        <Planos />
        <Agencias />
        <Duvidas />
        <Comecar />
      </main>
      <Rodape />
    </div>
  );
}
