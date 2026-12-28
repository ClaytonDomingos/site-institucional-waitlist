import { CEU } from "@/conteudo/viagem";
import { foto } from "@/conteudo/imagens";
import { fotoDe, type Cidade } from "@/lib/cidades";
import { cn } from "@/lib/format";
import "./viagem.css";

/** A cidade vista da janela do avião; sem foto nossa, o céu. A persiana abre ao aparecer (`ordem` = a vez dela na fila). */
export function Janela({ cidade, largura, ordem = 0, className }: { cidade: Cidade | null; largura: number; ordem?: number; className?: string }) {
  const id = fotoDe(cidade) ?? CEU;
  const src = (x: number) => foto(id, Math.round(largura * x), Math.round(largura * 1.36 * x)).replace("q=80", "q=70");
  return (
    <span aria-hidden className={cn("janela", className)} style={{ "--ordem": ordem } as React.CSSProperties}>
      <span className="janela-vidro">
        <img key={id} src={src(1)} srcSet={`${src(1)} 1x, ${src(2)} 2x`} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
      </span>
    </span>
  );
}
