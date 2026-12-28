import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";
import { MAX_DIAS, deIso, dias, hoje, iso, somarDias, textoDias } from "@/lib/viagem";

/* Ida e volta em dois toques: o primeiro marca a ida, o segundo a volta (até 30 dias, o limite do app).
   Tocar com as duas marcadas começa de novo. */

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const MESES_A_FRENTE = 23;

export function Calendario({ ida, volta, aoMudar }: { ida: string; volta: string; aoMudar: (ida: string, volta: string) => void }) {
  const inicio = hoje();
  const base = deIso(inicio);
  const [mes, setMes] = useState(() => {
    const d = ida ? deIso(ida) : base;
    return (d.getFullYear() - base.getFullYear()) * 12 + d.getMonth() - base.getMonth();
  });
  const primeiro = new Date(base.getFullYear(), base.getMonth() + mes, 1);
  const total = new Date(primeiro.getFullYear(), primeiro.getMonth() + 1, 0).getDate();
  const nome = primeiro.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const escolhendoVolta = !!ida && !volta;
  const limite = escolhendoVolta ? somarDias(ida, MAX_DIAS - 1) : "";

  const tocar = (d: string) => (escolhendoVolta && d >= ida ? aoMudar(ida, d) : aoMudar(d, ""));

  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Mês anterior" disabled={mes === 0} onClick={() => setMes(mes - 1)} className="foco inline-flex size-11 items-center justify-center rounded-[12px] hover:bg-gelo disabled:opacity-25">
          <ChevronLeft className="size-6" />
        </button>
        <p aria-live="polite" className="font-display text-[17px] font-bold whitespace-nowrap min-[360px]:text-[20px] first-letter:uppercase">
          {nome}
        </p>
        <button type="button" aria-label="Próximo mês" disabled={mes === MESES_A_FRENTE} onClick={() => setMes(mes + 1)} className="foco inline-flex size-11 items-center justify-center rounded-[12px] hover:bg-gelo disabled:opacity-25">
          <ChevronRight className="size-6" />
        </button>
      </div>
      <div aria-hidden className="mt-1 grid grid-cols-7 text-center text-[14px] font-medium text-[#5a5480]">
        {SEMANA.map((s, i) => (
          <span key={i} className="py-1.5">
            {s}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {Array.from({ length: total }, (_, i) => {
          const d = iso(new Date(primeiro.getFullYear(), primeiro.getMonth(), i + 1));
          const ponta = d === ida || d === volta;
          const dentro = !!volta && d > ida && d < volta;
          const fora = d < inicio || (!!limite && d > limite);
          return (
            <button
              key={d}
              type="button"
              disabled={fora}
              onClick={() => tocar(d)}
              aria-pressed={ponta || dentro}
              aria-label={`${deIso(d).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}${d === ida ? ", ida" : d === volta ? ", volta" : ""}`}
              style={i ? undefined : { gridColumnStart: primeiro.getDay() + 1 }}
              className={cn("foco relative h-11 text-[17px] font-semibold num disabled:text-[#a9a5c4]", (dentro || (volta && volta !== ida && ponta)) && "before:absolute before:inset-y-0 before:bg-gelo", dentro && "before:inset-x-0", volta && d === ida && "before:right-0 before:left-1/2", volta && d === volta && "before:right-1/2 before:left-0")}
            >
              <span className={cn("relative mx-auto flex size-11 items-center justify-center rounded-[13px] transition-colors", ponta ? "bg-laranja" : !fora && !dentro && "hover:bg-gelo")}>{i + 1}</span>
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {volta ? textoDias(dias(ida, volta)) : ida ? "Agora toque no dia da volta" : "Toque no dia da ida"}
      </p>
    </div>
  );
}
