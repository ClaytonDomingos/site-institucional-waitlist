import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, BadgeCheck, MapPin, Search } from "lucide-react";
import { CAPA } from "@/conteudo/viagem";
import { buscarAqui, buscarNoMundo, juntar, localDe, precisaDoServidor, type Cidade } from "@/lib/cidades";
import { cn } from "@/lib/format";

/* O campo da capa: escolher uma cidade da lista já responde a pergunta. */

export function BuscaCidade({ texto, aoDigitar, aoEscolher }: { texto: string; aoDigitar: (t: string) => void; aoEscolher: (c: Cidade) => void }) {
  const id = useId();
  const caixa = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [marcada, setMarcada] = useState(0);
  const [mundo, setMundo] = useState<{ termo: string; lista: Cidade[]; erro?: boolean }>({ termo: "", lista: [] });
  const [tentativa, setTentativa] = useState(0);
  /* Enter antes de a resposta chegar: escolhe assim que ela chega */
  const [esperando, setEsperando] = useState(false);

  const termo = texto.trim();
  const aqui = useMemo(() => buscarAqui(termo), [termo]);
  const pergunta = precisaDoServidor(termo, aqui);
  const buscando = pergunta && mundo.termo !== termo;
  const lista = useMemo(() => juntar(aqui, mundo.termo === termo ? mundo.lista : []), [aqui, mundo, termo]);
  const aberta = termo.length > 0;

  useEffect(() => {
    setMarcada(0);
    if (!pergunta) return;
    const ctrl = new AbortController();
    const t = window.setTimeout(() => {
      buscarNoMundo(termo, ctrl.signal)
        .then((l) => setMundo({ termo, lista: l }))
        .catch(() => !ctrl.signal.aborted && setMundo({ termo, lista: [], erro: true }));
    }, 320);
    return () => {
      window.clearTimeout(t);
      ctrl.abort();
    };
  }, [termo, pergunta, tentativa]);

  useEffect(() => {
    if (!esperando || buscando) return;
    setEsperando(false);
    if (lista[0]) aoEscolher(lista[0]);
  }, [esperando, buscando, lista, aoEscolher]);

  const confirmar = () => {
    if (!termo) campo.current?.focus();
    else if (lista[marcada]) aoEscolher(lista[marcada]);
    else if (buscando) setEsperando(true);
  };

  const tecla = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") aoDigitar("");
    if (!lista.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    setMarcada((m) => (m + (e.key === "ArrowDown" ? 1 : -1) + lista.length) % lista.length);
  };

  return (
    <div ref={caixa} className="relative scroll-mt-3 text-azul">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          confirmar();
        }}
        className="flex h-[62px] items-center rounded-[18px] border-2 border-azul bg-white pr-1.5 pl-4 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-laranja lg:h-[70px] lg:pl-5"
      >
        <Search aria-hidden className="size-6 shrink-0" />
        <input
          ref={campo}
          id="cidade"
          value={texto}
          onChange={(e) => {
            setEsperando(false);
            aoDigitar(e.target.value.slice(0, 60));
          }}
          onFocus={() => {
            /* o teclado toma metade da tela: o campo sobe para a lista caber */
            if (window.matchMedia("(max-width: 767px)").matches) window.setTimeout(() => caixa.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
          }}
          onKeyDown={tecla}
          role="combobox"
          aria-label={CAPA.titulo}
          aria-expanded={aberta && lista.length > 0}
          aria-controls={`${id}-lista`}
          aria-activedescendant={aberta && lista[marcada] ? `${id}-${marcada}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder={CAPA.campo}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[18px] font-medium outline-none placeholder:text-[#6b6590] lg:text-[21px]"
        />
        <button type="submit" aria-label="Escolher a cidade" className="botao botao-laranja h-[46px]! w-[50px] rounded-[13px]! px-0! lg:h-[54px]! lg:w-[60px]">
          <ArrowRight className="size-6" aria-hidden />
        </button>
      </form>

      {aberta && (
        <div className="mt-2 overflow-hidden bg-white lg:absolute lg:inset-x-0 lg:top-full lg:z-20 lg:rounded-[18px] lg:shadow-[0_24px_60px_-20px_rgb(11_1_82/0.45)]">
          <ul id={`${id}-lista`} role="listbox" aria-label="Cidades">
            {lista.map((c, i) => (
              <li
                key={c.id ?? c.osmRef}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === marcada}
                onPointerMove={() => setMarcada(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => aoEscolher(c)}
                className={cn("flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[14px] px-4 py-2 lg:rounded-none lg:px-5", i === marcada && "bg-gelo")}
              >
                {c.id ? <BadgeCheck aria-hidden className="size-6 shrink-0" /> : <MapPin aria-hidden className="size-6 shrink-0 opacity-70" />}
                <span className="min-w-0">
                  <b className="block truncate text-[17px] leading-[22px] font-semibold">{c.nome}</b>
                  <span className="block truncate text-[14px] leading-[19px] text-[#5a5480]">
                    {localDe(c)}
                    {c.id && " · atrações conferidas por especialista"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p role="status" className={cn("px-4 text-[15px] leading-[21px] text-[#5a5480] sm:px-5", (buscando || !lista.length) && "border-t border-azul/10 py-3.5 first:border-0")}>
            {buscando ? (
              "Procurando no mundo todo…"
            ) : lista.length ? null : mundo.erro && mundo.termo === termo ? (
              <>
                A busca não respondeu.{" "}
                <button type="button" onClick={() => (setMundo({ termo: "", lista: [] }), setTentativa((n) => n + 1))} className="sublinhado foco font-semibold text-azul">
                  Tentar de novo
                </button>
              </>
            ) : termo.length < 3 ? (
              "Continue digitando"
            ) : (
              "Não achamos essa cidade. Confira o nome ou tente a cidade vizinha."
            )}
          </p>
        </div>
      )}
    </div>
  );
}
