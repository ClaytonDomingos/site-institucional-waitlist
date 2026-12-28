import { Cabecalho } from "@/components/secoes/Cabecalho";
import { Abertura } from "@/components/secoes/Abertura";
import { Comparativo } from "@/components/secoes/Comparativo";
import { VejaOApp } from "@/components/secoes/VejaOApp";
import { Destinos } from "@/components/secoes/Destinos";
import { ModoViagem } from "@/components/secoes/ModoViagem";
import { Planos } from "@/components/secoes/Planos";
import { Agencias } from "@/components/secoes/Agencias";
import { Duvidas } from "@/components/secoes/Duvidas";
import { Rodape } from "@/components/secoes/Rodape";

/* ---------------------------------------------------------------------------
   O site é uma página só, na ordem da venda: o Dia 1 em Paris acontecendo na
   maquete, por que vale a pena, o app em vídeo, onde funciona, o que ele faz
   quando o plano muda, quanto custa, agências, dúvidas e o convite final.
--------------------------------------------------------------------------- */

export function Inicio() {
  return (
    <>
      <a href="#depois-da-abertura" className="pular botao botao-laranja">
        Pular a abertura
      </a>
      <Cabecalho />
      <main>
        <Abertura />
        <span id="depois-da-abertura" tabIndex={-1} />
        <Comparativo />
        <VejaOApp />
        <Destinos />
        <ModoViagem />
        <Planos />
        <Agencias />
        <Duvidas />
      </main>
      <Rodape />
    </>
  );
}
