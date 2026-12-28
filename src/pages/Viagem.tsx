import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus } from "lucide-react";
import { AMOSTRA, CAPA, CONTA, DUVIDAS_DA_VIAGEM, ESTILOS, GRUPOS, PERGUNTAS, VITRINE, type Estilo } from "@/conteudo/viagem";
import { EMPRESA, URL_APP, URL_CADASTRO, URL_ENTRAR, duvidas, textoGratis } from "@/conteudo/site";
import { EXEMPLO } from "@/conteudo/exemplo-paris";
import { fotoAtracao } from "@/conteudo/imagens";
import { VIDEOS } from "@/conteudo/videos";
import { VERIFICADAS, localDe, type Cidade } from "@/lib/cidades";
import { cn } from "@/lib/format";
import { usePrecos } from "@/lib/precos";
import { useEmailContato } from "@/lib/email-contato";
import { MODO_TRECHO, duracao } from "@/lib/texto";
import { cidadeDoAnuncio, comRespostas, dias, guardar, lerGuardadas, periodo, textoDias, type Respostas } from "@/lib/viagem";
import { Container } from "@/components/base";
import { Logotipo } from "@/components/layout";
import { VideoApp } from "@/components/VideoApp";
import { Janela } from "@/components/viagem/Janela";
import { BuscaCidade } from "@/components/viagem/BuscaCidade";
import { Calendario } from "@/components/viagem/Calendario";

/* ---------------------------------------------------------------------------
   /lp — a página de quem vem de anúncio, desenhada primeiro para o celular.
   A capa já faz a primeira pergunta do questionário do app, e cada resposta
   puxa a próxima: cidade → datas → quem vai → estilos → conta. Uma pergunta por
   tela, em fundo branco, com a ação sempre embaixo, no alcance do polegar. A
   foto só aparece dentro da janela do avião (Janela). As respostas seguem para
   o cadastro do app pelo endereço (lib/viagem.ts).

   Nada aqui consulta o Google Maps: o que depende dele (atrações, imperdíveis,
   hotel) é pergunta do app, depois da conta.

   ?destino=<id de DESTINOS> abre com a cidade escolhida, para anúncio de uma
   cidade só. O voltar do celular volta uma pergunta.
--------------------------------------------------------------------------- */

const ULTIMO = 4;
const CIDADES = VITRINE.map((id) => VERIFICADAS.find((c) => c.id === id)!);
const CINZA = "text-[#4b4670]";

export function Viagem() {
  const doAnuncio = useMemo(() => cidadeDoAnuncio(), []);
  const [r, setR] = useState<Respostas>(() => {
    const g = lerGuardadas();
    return doAnuncio && g.cidade?.id !== doAnuncio.id ? { ...g, cidade: doAnuncio } : g;
  });
  const [passo, setPasso] = useState(() => (r.cidade ? ((window.history.state as { passo?: number } | null)?.passo ?? (doAnuncio ? 1 : 0)) : 0));
  const [texto, setTexto] = useState("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const { roteirosGratis } = usePrecos();

  useEffect(() => guardar(r), [r]);

  /* ---- ir e voltar: cada pergunta é uma entrada no histórico ---- */
  const andou = useRef(0);
  const irPara = useCallback((n: number) => {
    window.history.pushState({ passo: n }, "");
    andou.current++;
    setPasso(n);
  }, []);
  const voltar = () => {
    if (andou.current > 0) return window.history.back();
    window.history.replaceState({ passo: passo - 1 }, "");
    setPasso(passo - 1);
  };
  useEffect(() => {
    window.history.replaceState({ ...(window.history.state as object | null), passo }, "");
    const ao = (e: PopStateEvent) => {
      andou.current = Math.max(0, andou.current - 1);
      setPasso((e.state as { passo?: number } | null)?.passo ?? 0);
    };
    window.addEventListener("popstate", ao);
    return () => window.removeEventListener("popstate", ao);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    if (passo > 0) titulo.current?.focus({ preventScroll: true });
  }, [passo]);

  const escolherCidade = useCallback(
    (c: Cidade) => {
      setR((x) => ({ ...x, cidade: c }));
      setTexto("");
      (document.activeElement as HTMLElement | null)?.blur();
      irPara(1);
    },
    [irPara],
  );

  const qtdDias = r.ida && r.volta ? dias(r.ida, r.volta) : 0;
  const quando = qtdDias ? periodo(r.ida, r.volta) : "";
  const quem = GRUPOS.find((g) => g.id === r.grupo)?.nome ?? "";
  const gosta = r.estilos.map((e) => ESTILOS.find((x) => x.id === e)!.nome).join(", ");
  const gratis = `${textoGratis(roteirosGratis)}, sem cartão`;

  if (passo === 0 || !r.cidade)
    return (
      <>
        <main>
          <section className="bg-white text-azul lg:flex lg:min-h-svh lg:flex-col">
            <header>
              <Container className="flex h-14 items-center justify-between lg:h-20">
                <Logotipo className="h-5 lg:h-7" />
                <a href={comRespostas(URL_ENTRAR, r)} className="foco -mr-3 inline-flex h-11 items-center px-3 text-[15px] font-medium lg:text-[16px]">
                  Já tenho conta
                </a>
              </Container>
            </header>

            <Container className="grid grid-cols-1 pt-3 pb-10 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center lg:gap-x-16 lg:pt-0 lg:pb-20">
              <div>
                <h1 className="titulo-pergunta">{CAPA.titulo}</h1>
                <p className={cn("mt-2.5 text-[16px] leading-[23px] text-balance lg:mt-5 lg:text-[20px] lg:leading-[29px]", CINZA)}>{CAPA.texto}</p>
                <div className="mt-5 lg:mt-8">
                  <BuscaCidade texto={texto} aoDigitar={setTexto} aoEscolher={escolherCidade} />
                </div>
                <p className={cn("mt-4 text-[16px] font-medium max-lg:hidden", CINZA)}>{gratis}</p>
              </div>

              {/* no celular, a lista da busca toma o lugar das janelas */}
              <div className={cn(texto && "max-lg:hidden")}>
                <ul aria-label="Cidades mais pedidas" className="mt-6 grid grid-cols-3 gap-x-4 gap-y-4 sm:grid-cols-5 lg:mt-0 lg:gap-x-5 lg:gap-y-8">
                  {CIDADES.map((c, i) => (
                    <li key={c.id} className={i >= 6 ? "max-sm:hidden" : undefined}>
                      <button type="button" onClick={() => escolherCidade(c)} className="foco block w-full cursor-pointer">
                        <Janela cidade={c} largura={130} ordem={i} />
                        <span className="mt-2 block text-center text-[15px] leading-[18px] font-semibold text-balance lg:text-[16px]">{c.nome}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={cn("mt-5 text-center text-[15px] font-medium lg:hidden", CINZA)}>{gratis}</p>
              </div>
            </Container>
          </section>
          <DepoisDaPergunta />
        </main>
        <Rodape />
      </>
    );

  return (
    <main className="flex min-h-dvh flex-col overflow-x-clip bg-white text-azul">
      <header className="sticky top-0 z-10 bg-white">
        <Container className="flex h-14 items-center justify-between lg:h-20">
          <button type="button" onClick={voltar} aria-label="Voltar" className="foco -ml-2.5 inline-flex size-11 items-center justify-center rounded-[12px] hover:bg-gelo">
            <ArrowLeft className="size-6" />
          </button>
          <Logotipo className="h-5 lg:h-7" />
          <span className={cn("w-11 text-right text-[14px] font-medium whitespace-nowrap", CINZA)}>{passo < ULTIMO && `${passo + 1} de ${ULTIMO}`}</span>
        </Container>
        <div aria-hidden className="h-1 bg-gelo">
          <div className="h-full bg-laranja transition-[width] duration-500" style={{ width: `${(Math.min(passo + 1, ULTIMO) / ULTIMO) * 100}%` }} />
        </div>
      </header>

      <Container className="grid flex-1 grid-cols-1 content-start pt-4 pb-40 max-lg:max-w-[620px] lg:grid-cols-[minmax(0,500px)_minmax(0,1fr)] lg:content-center lg:items-center lg:gap-20 lg:py-10 xl:gap-24">
        <div>
          {/* a viagem até aqui; tocar troca a cidade */}
          {passo < ULTIMO && (
            <button type="button" onClick={() => irPara(0)} aria-label={`${r.cidade.nome}${quando && `, ${quando}`}. Trocar a cidade`} className="foco mb-5 flex w-full items-center gap-3 text-left lg:hidden">
              <Janela key={r.cidade.nome} cidade={r.cidade} largura={44} className="w-11 shrink-0" />
              <span className="min-w-0 flex-1">
                <b className="block truncate font-display text-[19px] leading-[23px] font-bold">{r.cidade.nome}</b>
                <span className={cn("block truncate text-[14px] leading-[19px]", CINZA)}>{(passo > 1 && [quando, passo > 2 && quem].filter(Boolean).join(" · ")) || localDe(r.cidade)}</span>
              </span>
              <span className="sublinhado text-[15px] font-medium">Trocar</span>
            </button>
          )}

          <div key={passo} className="animate-push">
            {passo === 1 && (
              <>
                <h2 ref={titulo} tabIndex={-1} className="titulo-pergunta outline-none">
                  {PERGUNTAS.datas}
                </h2>
                <div className="mt-2 lg:mt-6">
                  <Calendario ida={r.ida} volta={r.volta} aoMudar={(ida, volta) => setR((x) => ({ ...x, ida, volta }))} />
                </div>
              </>
            )}

            {passo === 2 && (
              <>
                <h2 ref={titulo} tabIndex={-1} className="titulo-pergunta outline-none">
                  {PERGUNTAS.grupo}
                </h2>
                <ul className="mt-5 grid gap-3 lg:mt-8">
                  {GRUPOS.map((g) => (
                    <li key={g.id}>
                      <button
                        type="button"
                        aria-pressed={r.grupo === g.id}
                        onClick={() => {
                          setR((x) => ({ ...x, grupo: g.id }));
                          irPara(3);
                        }}
                        className="opcao foco gap-4 p-2.5 pr-4"
                      >
                        <img src={g.foto} alt="" className="size-16 shrink-0 rounded-[12px] object-cover" />
                        <span className="min-w-0 flex-1">
                          <b className="block font-display text-[20px] leading-[25px] font-bold">{g.nome}</b>
                          <span className={cn("block text-[15px] leading-[20px]", CINZA)}>{g.texto}</span>
                        </span>
                        <ArrowRight className="size-5 shrink-0" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {passo === 3 && (
              <>
                <h2 ref={titulo} tabIndex={-1} className="titulo-pergunta outline-none">
                  {PERGUNTAS.estilos}
                </h2>
                <p className={cn("mt-1.5 text-[16px] leading-[23px]", CINZA)}>Marque quantos quiser.</p>
                <ul className="mt-4 grid grid-cols-2 gap-2.5 lg:mt-7 lg:gap-3">
                  {ESTILOS.map((e) => {
                    const ligado = r.estilos.includes(e.id);
                    return (
                      <li key={e.id}>
                        <button type="button" aria-pressed={ligado} onClick={() => setR((x) => ({ ...x, estilos: alternar(x.estilos, e.id) }))} className="opcao foco h-16 gap-2.5 pr-2 pl-2 sm:gap-3">
                          <span className="relative size-12 shrink-0 max-[359px]:hidden">
                            <img src={e.foto} alt="" className="size-full rounded-[11px] object-cover" />
                            {ligado && (
                              <span className="absolute inset-0 inline-flex items-center justify-center rounded-[11px] bg-laranja">
                                <Check className="size-6" strokeWidth={3} aria-hidden />
                              </span>
                            )}
                          </span>
                          <b className="min-w-0 text-[15px] leading-[18px] font-semibold sm:text-[17px] sm:leading-[21px] max-[359px]:pl-2">{e.nome}</b>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {passo === ULTIMO && (
              <div className="max-lg:pt-2 max-lg:text-center">
                <div className="mx-auto mb-6 w-[min(190px,24dvh)] lg:hidden">
                  <Janela cidade={r.cidade} largura={190} />
                </div>
                <h2 ref={titulo} tabIndex={-1} className="titulo-pergunta outline-none">
                  {CONTA.titulo}
                </h2>
                <p className="mt-3 text-[17px] leading-[24px] font-semibold lg:hidden">{[r.cidade.nome, quando, quem].filter(Boolean).join(" · ")}</p>
                <p className={cn("mx-auto mt-2 max-w-md text-[16px] leading-[23px] lg:mx-0 lg:mt-5 lg:text-[19px] lg:leading-[28px]", CINZA)}>{CONTA.texto}</p>
              </div>
            )}
          </div>

          {/* a ação da tela: presa embaixo no celular, logo abaixo da pergunta no computador */}
          {passo !== 2 && (
            <div className="z-10 bg-white max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:border-t max-lg:border-azul/10 max-lg:px-[max(20px,calc(50vw-278px))] max-lg:pt-3 max-lg:pb-[max(12px,env(safe-area-inset-bottom))] lg:mt-8">
              {passo === 1 && (
                <Acao pode={qtdDias > 0} texto={`Continuar com ${textoDias(qtdDias)}`} pular={r.ida ? "Toque no dia da volta" : "Ainda não sei as datas"} aoIr={() => irPara(2)} aoPular={r.ida ? undefined : () => irPara(2)} />
              )}
              {passo === 3 && <Acao pode={r.estilos.length > 0} texto="Continuar" pular="Decidir depois" aoIr={() => irPara(ULTIMO)} aoPular={() => irPara(ULTIMO)} />}
              {passo === ULTIMO && (
                <>
                  <a href={comRespostas(URL_CADASTRO, r)} className="botao botao-laranja max-lg:w-full">
                    {CONTA.botao}
                    <ArrowRight className="size-5" aria-hidden />
                  </a>
                  <p className={cn("mt-2 flex flex-wrap items-center justify-center gap-x-2 whitespace-nowrap text-[14px] lg:mt-4 lg:justify-start lg:text-[16px]", CINZA)}>
                    {gratis}
                    <span aria-hidden className="max-[359px]:hidden">·</span>
                    <a href={comRespostas(URL_ENTRAR, r)} className="sublinhado foco inline-flex h-11 items-center font-medium text-azul">
                      Já tenho conta
                    </a>
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-6 max-lg:hidden xl:flex-row xl:items-center xl:gap-10">
          <Janela key={r.cidade.nome} cidade={r.cidade} largura={400} className="w-[min(270px,38dvh)] shrink-0 xl:w-[min(380px,52dvh)]" />
          <div className="min-w-0 xl:flex-1">
            <p className="font-display text-[34px] leading-[37px] font-extrabold">{r.cidade.nome}</p>
            {[quando, quem, gosta].filter(Boolean).map((x) => (
              <p key={x} className={cn("mt-2 text-[18px] leading-[25px]", CINZA)}>
                {x}
              </p>
            ))}
            <button type="button" onClick={() => irPara(0)} className="sublinhado foco mt-3 h-11 cursor-pointer text-[16px] font-medium">
              Trocar a cidade
            </button>
          </div>
        </aside>
      </Container>
    </main>
  );
}

const alternar = (lista: Estilo[], e: Estilo) => (lista.includes(e) ? lista.filter((x) => x !== e) : [...lista, e]);

/** Com resposta, continuar; sem ela, deixar para depois, no mesmo lugar. Sem `aoPular`, só diz o que falta. */
function Acao({ pode, texto, pular, aoIr, aoPular }: { pode: boolean; texto: string; pular: string; aoIr: () => void; aoPular?: () => void }) {
  return pode ? (
    <button type="button" onClick={aoIr} className="botao botao-laranja max-lg:w-full">
      {texto}
      <ArrowRight className="size-5" aria-hidden />
    </button>
  ) : (
    <button type="button" onClick={aoPular} disabled={!aoPular} className={cn("botao max-lg:w-full", aoPular ? "bg-gelo hover:bg-[#dfe3f7]" : "pointer-events-none px-0! font-semibold", !aoPular && CINZA)}>
      {pular}
    </button>
  );
}

/* ---- abaixo da pergunta: um dia de verdade, as dúvidas e a pergunta de novo ---- */

const PARADAS = EXEMPLO.dias[0].paradas;

function voltarACidade() {
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById("cidade")?.focus({ preventScroll: true });
}

function DepoisDaPergunta() {
  const precos = usePrecos();
  const lista = duvidas(precos).filter((d) => DUVIDAS_DA_VIAGEM.includes(d.id));
  return (
    <>
      <section className="bg-gelo py-14 text-azul sm:py-24">
        <Container className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:gap-20">
          <div>
            <h2 className="titulo-secao">{AMOSTRA.titulo}</h2>
            <p className="mt-4 max-w-xl text-[17px] leading-[26px] text-[#4b4670] sm:text-[19px] sm:leading-[29px]">{AMOSTRA.texto}</p>
            <ol className="mt-8 border-t-2 border-azul">
              {PARADAS.map((p) => (
                <li key={p.nome} className="flex items-center gap-4 border-b border-azul/15 py-3 sm:gap-6">
                  <span className="w-[62px] shrink-0 font-display text-[23px] font-extrabold num sm:w-[84px] sm:text-[30px]">{p.inicio}</span>
                  <span className="min-w-0 flex-1">
                    <b className="block font-display text-[18px] leading-[23px] font-bold sm:text-[22px] sm:leading-[27px]">{p.nome}</b>
                    {p.trecho && (
                      <span className="block text-[15px] leading-[21px] text-[#5a5480]">
                        {duracao(p.trecho.min)} {MODO_TRECHO[p.trecho.modo]}
                      </span>
                    )}
                  </span>
                  {p.foto && <img src={fotoAtracao(p.foto, 200)} alt="" loading="lazy" className="h-[58px] w-[76px] shrink-0 rounded-[12px] object-cover sm:h-[68px] sm:w-[100px]" />}
                </li>
              ))}
            </ol>
          </div>
          <VideoApp {...VIDEOS.visaoGeral} className="mx-auto w-full max-w-[360px]" />
        </Container>
      </section>

      <section className="bg-laranja py-14 text-azul sm:py-24">
        <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <h2 className="titulo-secao">E aí, para onde vamos?</h2>
            <button type="button" onClick={voltarACidade} className="botao botao-azul mt-7 max-sm:w-full">
              Escolher a cidade
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </div>
          <div className="border-t-2 border-azul">
            {lista.map((d) => (
              <details key={d.id} name="duvidas" className="group border-b border-azul/30">
                <summary className="foco flex cursor-pointer list-none items-center justify-between gap-6 py-4.5 font-display text-[20px] leading-[26px] font-bold sm:text-[23px] [&::-webkit-details-marker]:hidden">
                  {d.q}
                  <Plus className="size-6 shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-2xl pb-5 text-[17px] leading-[26px]">{d.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

function Rodape() {
  const email = useEmailContato();
  const link = "foco inline-flex min-h-11 items-center hover:text-laranja";
  return (
    <footer className="noite bg-azul-noite py-8 text-[15px] leading-[22px] text-white/85">
      <Container className="flex flex-col gap-x-8 gap-y-2 lg:flex-row lg:items-center lg:justify-between">
        <span>
          © {new Date().getFullYear()} {EMPRESA.nome}
        </span>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6">
          <a href={`${URL_APP}/termos`} className={link}>
            Termos de uso
          </a>
          <a href={`${URL_APP}/privacidade`} className={link}>
            Privacidade
          </a>
          <a href={`mailto:${email}`} className={link}>
            {email}
          </a>
        </nav>
        <span className="text-[14px] text-white/75">Fotos: Unsplash. Cidades: © OpenStreetMap contributors</span>
      </Container>
    </footer>
  );
}
