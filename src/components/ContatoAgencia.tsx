import { useEffect, useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { EQUIPE_AGENCIA, VIAGENS_AGENCIA, type EquipeAgencia, type PedidoContato, type ViagensAgencia } from "@/conteudo/contato-agencia";
import { Button, Field, Input, Modal, Note, Select, Textarea } from "@/components/ui";
import { enviarContato, fecharContatoAgencia, nomeInformado, useContatoAgenciaAberto } from "@/lib/contato-agencia";
import { useEmailContato } from "@/lib/email-contato";
import { emailValido, fmtTelefone, telefoneValido } from "@/lib/validar";

/* ---------------------------------------------------------------------------
   "Falar com a gente", para agências: o plano é sob medida, então no lugar
   do preço a agência conta como trabalha. Um modal só, montado em main.tsx;
   qualquer seção abre com abrirContatoAgencia() (lib/contato-agencia.ts).
--------------------------------------------------------------------------- */

const VAZIO = { nome: "", agencia: "", email: "", whatsapp: "", cidade: "", equipe: "" as EquipeAgencia | "", viagensMes: "" as ViagensAgencia | "", mensagem: "", website: "" };
type Form = typeof VAZIO;
type Erros = Partial<Record<keyof Form, string>>;

function validar(f: Form): Erros {
  const e: Erros = {};
  if (f.nome.trim().length < 2) e.nome = "Informe o seu nome";
  if (f.agencia.trim().length < 2) e.agencia = "Informe o nome da agência";
  if (!emailValido(f.email)) e.email = "E-mail inválido";
  if (!telefoneValido(f.whatsapp)) e.whatsapp = "WhatsApp com DDD";
  return e;
}

export function ContatoAgencia() {
  const aberto = useContatoAgenciaAberto();
  const emailContato = useEmailContato();
  const [f, setF] = useState<Form>(VAZIO);
  const [tentou, setTentou] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [falha, setFalha] = useState<string | null>(null);
  const erros = tentou ? validar(f) : {};
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  /* reabriu depois de enviar: começa um pedido novo */
  useEffect(() => {
    if (aberto && enviado) {
      setF(VAZIO);
      setTentou(false);
      setEnviado(false);
    }
    if (aberto) {
      setFalha(null);
      if (nomeInformado()) set("agencia", nomeInformado());
    }
  }, [aberto]);

  const enviar = async () => {
    setTentou(true);
    if (Object.keys(validar(f)).length || enviando) return;
    const pedido: PedidoContato = {
      nome: f.nome.trim(),
      agencia: f.agencia.trim(),
      email: f.email.trim().toLowerCase(),
      whatsapp: fmtTelefone(f.whatsapp),
      ...(f.cidade.trim() && { cidade: f.cidade.trim() }),
      ...(f.equipe && { equipe: f.equipe }),
      ...(f.viagensMes && { viagensMes: f.viagensMes }),
      ...(f.mensagem.trim() && { mensagem: f.mensagem.trim() }),
      ...(f.website && { website: f.website }),
    };
    setEnviando(true);
    setFalha(null);
    try {
      await enviarContato(pedido);
      setEnviado(true);
    } catch (err) {
      setFalha(err instanceof Error ? err.message : "Não conseguimos enviar o pedido agora.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      open={aberto}
      onClose={fecharContatoAgencia}
      title={enviado ? "Pedido enviado" : "Fale com a gente"}
      subtitle={enviado ? undefined : "O plano de agência é sob medida. Conte como a sua trabalha e montamos a proposta."}
      width={600}
      footer={
        enviado ? (
          <Button variant="primary" onClick={fecharContatoAgencia}>
            Fechar
          </Button>
        ) : (
          <>
            <Button onClick={fecharContatoAgencia}>Cancelar</Button>
            <Button variant="primary" loading={enviando} icon={<Send className="size-4" />} onClick={() => void enviar()}>
              Enviar pedido
            </Button>
          </>
        )
      }
    >
      {enviado ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-surface-2 text-fg">
            <CircleCheck className="size-6" />
          </span>
          <p className="mt-4 text-title-3 font-semibold text-fg">Recebemos os dados da {f.agencia.trim()}</p>
          <p className="mt-1.5 max-w-sm text-body text-muted">A gente responde em até 1 dia útil, pelo WhatsApp ou pelo e-mail que você informou.</p>
        </div>
      ) : (
        <form
          className="space-y-3.5"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void enviar();
          }}
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="Seu nome" required error={erros.nome}>
              <Input value={f.nome} invalid={!!erros.nome} onChange={(e) => set("nome", e.target.value)} autoComplete="name" maxLength={120} />
            </Field>
            <Field label="Nome da agência" required error={erros.agencia}>
              <Input value={f.agencia} invalid={!!erros.agencia} onChange={(e) => set("agencia", e.target.value)} autoComplete="organization" maxLength={120} />
            </Field>
            <Field label="E-mail" required error={erros.email}>
              <Input type="email" value={f.email} invalid={!!erros.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" maxLength={160} />
            </Field>
            <Field label="WhatsApp" required error={erros.whatsapp}>
              <Input value={f.whatsapp} inputMode="tel" invalid={!!erros.whatsapp} onChange={(e) => set("whatsapp", fmtTelefone(e.target.value))} autoComplete="tel" placeholder="(51) 99999-9999" />
            </Field>
            <Field label="Quantas pessoas vão usar" hint="Opcional">
              <Select aria-label="Quantas pessoas vão usar" className="w-full" value={f.equipe} onChange={(v) => set("equipe", v as EquipeAgencia)} placeholder="Escolha" options={EQUIPE_AGENCIA.map((o) => ({ value: o.id, label: o.rotulo }))} />
            </Field>
            <Field label="Viagens vendidas por mês" hint="Opcional">
              <Select aria-label="Viagens vendidas por mês" className="w-full" value={f.viagensMes} onChange={(v) => set("viagensMes", v as ViagensAgencia)} placeholder="Escolha" options={VIAGENS_AGENCIA.map((o) => ({ value: o.id, label: o.rotulo }))} />
            </Field>
          </div>
          <Field label="Cidade e UF" hint="Opcional">
            <Input value={f.cidade} onChange={(e) => set("cidade", e.target.value)} maxLength={80} placeholder="Ex.: Gramado/RS" />
          </Field>
          <Field label="O que você procura" hint="Opcional">
            <Textarea value={f.mensagem} onChange={(e) => set("mensagem", e.target.value)} maxLength={1000} rows={3} placeholder="Destinos que mais vende, como monta os roteiros hoje, o que precisa." />
          </Field>
          {/* armadilha para robôs: gente não vê nem preenche */}
          <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
            <label>
              Site
              <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} />
            </label>
          </div>
          {falha && (
            <Note tone="red" title={falha}>
              Se preferir, escreva para{" "}
              <a href={`mailto:${emailContato}`} className="font-medium underline underline-offset-4">
                {emailContato}
              </a>
              .
            </Note>
          )}
          <p className="text-body-2 text-muted">Usamos estes dados só para responder ao seu pedido.</p>
          <button type="submit" hidden />
        </form>
      )}
    </Modal>
  );
}
