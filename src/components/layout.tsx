import { Moon, Sun } from "lucide-react";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/format";
import { MARCA } from "@/conteudo/site";
import { IconButton } from "@/components/ui";

/* ---------------------------------------------------------------------------
   Logotipo, Marca e ThemeToggle (o ThemeToggle é igual ao do app).
--------------------------------------------------------------------------- */

/**
 * Logotipo (arquivos em public/marca, cópias do app), horizontal ou `empilhado`:
 * azul e laranja no tema claro, texto branco no escuro. A altura vem do
 * `className` (ex.: `h-6 sm:h-7`) e a largura segue a proporção do desenho.
 */
export function Logotipo({ empilhado, className }: { empilhado?: boolean; className?: string }) {
  const arquivo = empilhado ? "logo-empilhado" : "logo";
  return (
    <span role="img" aria-label={MARCA} className={cn("inline-flex shrink-0", className)} style={{ aspectRatio: empilhado ? "2041 / 1114" : "2422 / 362" }}>
      <img src={`/marca/${arquivo}.svg`} alt="" aria-hidden className="h-full w-full dark:hidden" />
      <img src={`/marca/${arquivo}-branco.svg`} alt="" aria-hidden className="hidden h-full w-full dark:block" />
    </span>
  );
}

/** O logotipo como botão que volta ao topo. */
export function Marca({ onClick, empilhado, className }: { onClick?: () => void; empilhado?: boolean; className?: string }) {
  return (
    <button type="button" onClick={onClick} className="focus-ring inline-flex shrink-0 rounded-tile" aria-label={`${MARCA}, voltar ao topo`}>
      <Logotipo empilhado={empilhado} className={className} />
    </button>
  );
}

export function ThemeToggle({ compact }: { compact?: boolean }) {
  const { theme, setTheme, toggleTheme } = useApp();
  if (compact) {
    return (
      <IconButton label={theme === "light" ? "Tema escuro" : "Tema claro"} onClick={toggleTheme}>
        {theme === "light" ? <Moon /> : <Sun />}
      </IconButton>
    );
  }
  return (
    <div className="inline-flex items-center gap-0.5 rounded-tile bg-surface-3 p-[3px]" role="radiogroup" aria-label="Tema">
      {(["light", "dark"] as const).map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={theme === t}
          onClick={() => setTheme(t)}
          aria-label={t === "light" ? "Tema claro" : "Tema escuro"}
          className={cn(
            "inline-flex size-6.5 items-center justify-center rounded-[5px] border transition-colors duration-150",
            theme === t ? "border-line bg-surface-2 text-fg shadow-xs" : "border-transparent text-muted hover:text-fg",
          )}
        >
          {t === "light" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
      ))}
    </div>
  );
}
