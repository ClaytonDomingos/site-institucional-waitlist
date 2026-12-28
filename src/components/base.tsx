import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { URL_CADASTRO } from "@/conteudo/site";
import { cn } from "@/lib/format";

/* Peças comuns das seções: contêiner e a chamada para o cadastro. Títulos: classes
   `titulo-capa` e `titulo-secao` (index.css). */

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1288px] px-5 sm:px-8 lg:px-10", className)}>{children}</div>;
}

/** O pedido do site, sempre o mesmo: laranja sobre azul e foto, azul sobre laranja e branco. */
export function Chamada({ texto = "Criar meu roteiro grátis", cor = "laranja", className }: { texto?: string; cor?: "laranja" | "azul"; className?: string }) {
  return (
    <a href={URL_CADASTRO} className={cn("botao", cor === "azul" ? "botao-azul" : "botao-laranja", className)}>
      {texto}
      <ArrowRight className="size-5" aria-hidden />
    </a>
  );
}

export function rolarPara(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
