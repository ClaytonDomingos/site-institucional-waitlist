import { useState } from "react";
import { Menu, X } from "lucide-react";
import { SECOES, URL_CADASTRO, URL_ENTRAR } from "@/conteudo/site";
import { Marca } from "@/components/layout";
import { rolarPara } from "@/components/base";
import { cn } from "@/lib/format";

/** Barra branca que flutua sobre a maquete: lê bem de dia e de noite. */
export function Cabecalho() {
  const [aberto, setAberto] = useState(false);
  const ir = (id: string) => {
    setAberto(false);
    rolarPara(id);
  };
  return (
    <header className="fixed inset-x-3 top-3 z-40 mx-auto max-w-[1240px] rounded-[18px] bg-white text-azul shadow-[0_10px_30px_-12px_rgb(11_1_82/0.45)] sm:inset-x-6 sm:top-4" onKeyDown={(e) => e.key === "Escape" && setAberto(false)}>
      <div className="flex h-14 items-center justify-between gap-3 pr-2 pl-4 sm:h-16 sm:pr-3 sm:pl-6">
        <Marca className="h-5 sm:h-6.5" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
        <nav aria-label="Seções" className="hidden items-center lg:flex">
          {SECOES.map((s) => (
            <button key={s.id} type="button" onClick={() => ir(s.id)} className="foco h-11 rounded-[10px] px-2.5 text-[16px] font-medium whitespace-nowrap transition-colors hover:bg-gelo xl:px-4">
              {s.label}
            </button>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5">
          <a href={URL_ENTRAR} className="foco hidden h-11 items-center rounded-[10px] px-4 text-[16px] font-medium transition-colors hover:bg-gelo sm:inline-flex">
            Entrar
          </a>
          <a href={URL_CADASTRO} className="botao botao-laranja botao-curto max-[389px]:hidden">
            Começar grátis
          </a>
          <button type="button" aria-label="Menu" aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)} className="foco inline-flex size-11 items-center justify-center rounded-[10px] lg:hidden">
            {aberto ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>
      <div id="menu" className={cn("dobra lg:hidden", aberto && "dobra-aberta")} inert={!aberto}>
        <ul className="min-h-0 overflow-hidden px-4 sm:px-6">
          {SECOES.map((s) => (
            <li key={s.id} className="border-t border-azul/15">
              <button type="button" onClick={() => ir(s.id)} className="foco w-full py-3.5 text-left font-display text-[22px] font-bold">
                {s.label}
              </button>
            </li>
          ))}
          <li className="border-t border-azul/15 pb-2">
            <a href={URL_ENTRAR} className="foco block py-3.5 font-display text-[22px] font-bold">
              Entrar
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
