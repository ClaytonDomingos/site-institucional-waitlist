import { cn } from "@/lib/format";
import { MARCA } from "@/conteudo/site";

/**
 * Logotipo (arquivos em public/marca, cópias do app), horizontal ou `empilhado`; `branca` para fundo azul.
 * A altura vem do `className` (ex.: `h-6 sm:h-7`) e a largura segue a proporção do desenho.
 */
export function Logotipo({ empilhado, branca, className }: { empilhado?: boolean; branca?: boolean; className?: string }) {
  const arquivo = `${empilhado ? "logo-empilhado" : "logo"}${branca ? "-branco" : ""}`;
  const [largura, altura] = empilhado ? [2041, 1114] : [2422, 362];
  return <img src={`/marca/${arquivo}.svg`} alt={MARCA} width={largura} height={altura} className={cn("w-auto max-w-none shrink-0", className)} />;
}

/**
 * O logotipo como botão que volta ao topo. Ele cede espaço (`min-w-0`) de propósito: o SVG tem 2422 px de
 * largura natural e, no Safari do iPhone, o cabeçalho apareceu sem o botão e sem o menu, como se ela valesse.
 */
export function Marca({ onClick, empilhado, branca, className }: { onClick?: () => void; empilhado?: boolean; branca?: boolean; className?: string }) {
  return (
    <button type="button" onClick={onClick} className="foco inline-flex min-w-0 overflow-hidden" aria-label={`${MARCA}, voltar ao topo`}>
      <Logotipo empilhado={empilhado} branca={branca} className={className} />
    </button>
  );
}
