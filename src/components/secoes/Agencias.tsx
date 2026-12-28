import { useState } from "react";
import { EXEMPLO } from "@/conteudo/exemplo-paris";
import { fotoAtracao } from "@/conteudo/imagens";
import { VANTAGENS_AGENCIA } from "@/conteudo/site";
import { cn } from "@/lib/format";
import { Container } from "@/components/base";
import { abrirContatoAgencia } from "@/lib/contato-agencia";

/* Para agências: a pessoa digita o nome da agência, escolhe a cor e vê o roteiro já com a
   marca dela. O nome segue para o formulário de contato. */

const CORES = [
  { nome: "Verde", cor: "#0b6b4f" },
  { nome: "Vinho", cor: "#8c1d40" },
  { nome: "Azul", cor: "#13017c" },
  { nome: "Preto", cor: "#1b1b1f" },
];
const DIA = EXEMPLO.dias[1];

export function Agencias() {
  const [nome, setNome] = useState("");
  const [cor, setCor] = useState(CORES[0].cor);
  const mostrado = nome.trim() || "Sua Agência";
  const iniciais = mostrado.split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

  return (
    <section id="agencias" className="bg-white py-20 text-azul sm:py-28 lg:py-32">
      <Container className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="titulo-secao">Roteiros com a marca da sua agência</h2>
          <div className="mt-8 max-w-lg">
            <label htmlFor="nome-agencia" className="text-[17px] font-semibold">
              Escreva o nome da agência e veja
            </label>
            <input
              id="nome-agencia"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              maxLength={32}
              autoComplete="organization"
              placeholder="Ex.: Rota Sul Viagens"
              className="mt-2 h-16 w-full rounded-[16px] border-2 border-azul bg-white px-5 font-display text-[22px] font-bold text-azul outline-none placeholder:font-medium placeholder:text-[#6b6690] focus:shadow-[0_0_0_4px_var(--laranja)]"
            />
            <div className="mt-4 flex items-center gap-3" role="group" aria-label="Cor da marca">
              {CORES.map((c) => (
                <button
                  key={c.cor}
                  type="button"
                  aria-label={c.nome}
                  aria-pressed={cor === c.cor}
                  onClick={() => setCor(c.cor)}
                  style={{ background: c.cor }}
                  className={cn("foco size-11 rounded-full transition-transform duration-200 hover:scale-110", cor === c.cor && "shadow-[0_0_0_3px_#fff,0_0_0_6px_var(--laranja)]")}
                />
              ))}
            </div>
          </div>
          <ul className="mt-9 grid max-w-xl grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
            {VANTAGENS_AGENCIA.map((v) => (
              <li key={v.titulo} className="text-[16px] leading-[23px] text-[#4b4670]">
                <b className="block font-semibold text-azul">{v.titulo}</b>
                {v.texto}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <button type="button" onClick={() => abrirContatoAgencia(nome.trim())} className="botao botao-azul max-sm:w-full">
              Falar com a gente
            </button>
            <span className="text-[15px] text-[#4b4670]">Plano sob medida. Resposta em até 1 dia útil</span>
          </div>
        </div>

        <div className="rounded-[24px] bg-gelo p-5 sm:p-10">
          <div className="mx-auto max-w-[440px] overflow-hidden rounded-[14px] bg-white shadow-[0_24px_60px_-24px_rgb(19_1_124/0.35)]">
            <div className="flex items-center gap-4 px-6 py-5 text-white transition-colors duration-300" style={{ background: cor }}>
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white font-display text-[19px] font-extrabold" style={{ color: cor }}>
                {iniciais}
              </span>
              <span className="min-w-0 truncate font-display text-[23px] leading-[28px] font-bold">{mostrado}</span>
            </div>
            <div className="p-6">
              <p className="font-display text-[24px] leading-[29px] font-bold" style={{ color: cor }}>
                {EXEMPLO.titulo.split(":")[0]}
              </p>
              <p className="mt-1 text-[15px] text-[#4b4670]">
                Dia {DIA.numero}, {DIA.tema}
              </p>
              <ul className="mt-5 space-y-3.5">
                {DIA.paradas.filter((p) => p.numero && p.foto).slice(0, 4).map((p) => (
                  <li key={p.nome} className="flex items-center gap-4">
                    <img src={fotoAtracao(p.foto!, 160)} alt="" loading="lazy" className="size-14 shrink-0 rounded-[10px] object-cover" />
                    <span className="min-w-0">
                      <b className="block text-[16px] font-bold num" style={{ color: cor }}>
                        {p.inicio}
                      </b>
                      <span className="block truncate text-[16px] text-azul">{p.nome}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
