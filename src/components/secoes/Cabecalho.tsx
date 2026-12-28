import { Menu } from "lucide-react";
import { SECOES, URL_ENTRAR } from "@/conteudo/site";
import { Button, Dropdown, IconButton, type MenuItem } from "@/components/ui";
import { Marca, ThemeToggle } from "@/components/layout";
import { Container, rolarPara } from "@/components/base";
import { irParaCadastro } from "@/lib/app";

/** Cabeçalho fixo: marca, âncoras das seções, tema e a entrada do app (entrar e criar conta). */
export function Cabecalho() {
  const itensMenu: MenuItem[] = [
    ...SECOES.map((s) => ({ label: s.label, onClick: () => rolarPara(s.id) })),
    { divider: true },
    { label: "Criar conta grátis", onClick: irParaCadastro },
    { label: "Entrar", onClick: () => window.location.assign(URL_ENTRAR) },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <Container className="flex h-14 items-center justify-between gap-3 sm:h-16">
        <Marca className="h-5.5 sm:h-7" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />

        <nav aria-label="Seções" className="hidden items-center gap-1 lg:flex">
          {SECOES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => rolarPara(s.id)}
              className="focus-ring h-8 rounded-tile px-2 text-body font-medium whitespace-nowrap text-muted transition-colors xl:px-3 hover:bg-surface-hover hover:text-fg"
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:contents">
            <ThemeToggle compact />
          </span>
          <a
            href={URL_ENTRAR}
            className="focus-ring hidden h-8 items-center rounded-tile px-3 text-body font-medium text-fg transition-colors hover:bg-surface-hover sm:inline-flex"
          >
            Entrar
          </a>
          {/* abaixo de 380 px o logo e o botão não cabem juntos: a chamada fica no menu */}
          <span className="contents max-[379px]:hidden">
            <Button variant="primary" onClick={irParaCadastro} className="max-sm:h-10">
              Começar grátis
            </Button>
          </span>
          <span className="lg:hidden">
            <Dropdown
              width={230}
              items={itensMenu}
              trigger={
                <IconButton label="Menu" className="max-sm:size-10">
                  <Menu />
                </IconButton>
              }
            />
          </span>
        </div>
      </Container>
    </header>
  );
}
