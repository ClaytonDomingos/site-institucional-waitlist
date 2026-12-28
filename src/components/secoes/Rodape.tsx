import { Mail } from "lucide-react";
import { EMPRESA, SECOES, SLOGAN, URL_CADASTRO, URL_ENTRAR } from "@/conteudo/site";
import { Marca, ThemeToggle } from "@/components/layout";
import { Container, rolarPara } from "@/components/base";
import { useEmailContato } from "@/lib/email-contato";

const LINK = "focus-ring rounded-badge text-muted hover:text-fg hover:underline";

export function Rodape() {
  const email = useEmailContato();
  const ano = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid grid-cols-1 gap-8 pt-10 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Marca empilhado className="h-16" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
          <p className="mt-4 max-w-sm text-body-2 text-muted">
            {SLOGAN.titulo}. {SLOGAN.texto} Curadoria de quem vive de turismo há 25 anos.
          </p>
          <div className="mt-4">
            <ThemeToggle />
          </div>
        </div>
        <nav aria-label="Rodapé" className="lg:col-span-3">
          <p className="text-body font-semibold text-fg">Navegação</p>
          <ul className="mt-3 space-y-2 text-body-2">
            {SECOES.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => rolarPara(s.id)} className={LINK}>
                  {s.label}
                </button>
              </li>
            ))}
            <li>
              <a href={URL_CADASTRO} className={LINK}>
                Criar conta
              </a>
            </li>
            <li>
              <a href={URL_ENTRAR} className={LINK}>
                Entrar
              </a>
            </li>
          </ul>
        </nav>
        <div className="lg:col-span-4">
          <p className="text-body font-semibold text-fg">Contato</p>
          <ul className="mt-3 space-y-2 text-body-2 text-muted">
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-fg hover:underline">
                {email}
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <Container className="mt-8 flex flex-col gap-2 border-t border-line py-5 text-caption text-muted sm:flex-row sm:justify-between">
        <span>© {ano} {EMPRESA.nome}</span>
        <span>Fotos: Unsplash · Mapas: © Esri, © OpenStreetMap contributors</span>
      </Container>
    </footer>
  );
}
