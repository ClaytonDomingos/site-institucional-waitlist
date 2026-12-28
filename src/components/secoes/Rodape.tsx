import amanhecer from "@/assets/maquete/amanhecer.webp";
import { EMPRESA, SECOES, SLOGAN, URL_CADASTRO, URL_ENTRAR, textoGratis } from "@/conteudo/site";
import { Marca } from "@/components/layout";
import { Chamada, Container, rolarPara } from "@/components/base";
import { useEmailContato } from "@/lib/email-contato";
import { usePrecos } from "@/lib/precos";

/* O convite final, com a maquete ao fundo (foto da própria cena), e o rodapé. */

const LINK = "foco inline-flex min-h-11 items-center text-[16px] text-white/85 transition-colors hover:text-laranja";

export function Rodape() {
  const email = useEmailContato();
  const { roteirosGratis } = usePrecos();
  return (
    <>
      <section id="comecar" className="noite relative isolate overflow-hidden bg-azul">
        <img src={amanhecer} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover object-[69%_50%]" />
        <div className="veu veu-topo absolute inset-0 -z-10" />
        <Container className="flex min-h-[92svh] flex-col py-24 lg:justify-center">
          <h2 className="titulo-capa max-w-[11ch]">{SLOGAN.titulo}</h2>
          <p className="mt-5 max-w-md text-[19px] leading-[28px] text-white/90 sm:text-[21px] sm:leading-[31px]">Conte para onde vai e veja o primeiro dia pronto.</p>
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Chamada className="max-sm:w-full" />
            <span className="text-[15px] text-white/85">{textoGratis(roteirosGratis)}, sem cartão</span>
          </div>
        </Container>
      </section>

      <footer className="noite bg-azul-noite py-14 sm:py-16">
        <Container className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Marca branca empilhado className="h-20" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
            <p className="mt-5 max-w-xs text-[16px] leading-[24px] text-white/85">Curadoria de quem vive de turismo há 25 anos.</p>
          </div>
          <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-14 sm:grid-cols-3">
            <ul>
              {SECOES.slice(0, 3).map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => rolarPara(s.id)} className={LINK}>
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
            <ul>
              {SECOES.slice(3).map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => rolarPara(s.id)} className={LINK}>
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
            <ul className="max-sm:col-span-2">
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
              <li>
                <a href={`mailto:${email}`} className={LINK}>
                  {email}
                </a>
              </li>
            </ul>
          </nav>
        </Container>
        <Container className="mt-12">
          <p className="flex flex-col gap-2 border-t border-white/20 pt-6 text-[14px] leading-[21px] text-white/75 sm:flex-row sm:justify-between">
            <span>
              © {new Date().getFullYear()} {EMPRESA.nome}
            </span>
            <span>Fotos: Unsplash. Maquete: © OpenMapTiles © OpenStreetMap contributors</span>
          </p>
        </Container>
      </footer>
    </>
  );
}
