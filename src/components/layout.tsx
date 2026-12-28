import { cn } from "@/lib/format";
import { MARCA } from "@/conteudo/site";

/**
 * Logotipo (arquivos em public/marca, cópias do app), horizontal ou `empilhado`; `branca` para fundo azul.
 * A altura vem do `className` (ex.: `h-6 sm:h-7`) e a largura segue a proporção do desenho.
 */
export function Logotipo({ empilhado, branca, className }: { empilhado?: boolean; branca?: boolean; className?: string }) {
  const arquivo = `${empilhado ? "logo-empilhado" : "logo"}${branca ? "-branco" : ""}`;
  return (
    <span role="img" aria-label={MARCA} className={cn("inline-flex shrink-0", className)} style={{ aspectRatio: empilhado ? "2041 / 1114" : "2422 / 362" }}>
      <img src={`/marca/${arquivo}.svg`} alt="" aria-hidden className="h-full w-full" />
    </span>
  );
}

/** O logotipo como botão que volta ao topo. */
export function Marca({ onClick, empilhado, branca, className }: { onClick?: () => void; empilhado?: boolean; branca?: boolean; className?: string }) {
  return (
    <button type="button" onClick={onClick} className="foco inline-flex shrink-0" aria-label={`${MARCA}, voltar ao topo`}>
      <Logotipo empilhado={empilhado} branca={branca} className={className} />
    </button>
  );
}
