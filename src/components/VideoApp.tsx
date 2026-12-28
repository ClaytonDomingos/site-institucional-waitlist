import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/format";
import { IconButton } from "@/components/ui";

/* ---------------------------------------------------------------------------
   Vídeo curto do app (src/assets/videos), em pé, com a legenda já na imagem.
   Toca sozinho e sem som quando aparece na tela, e para quando sai. O som só
   liga por escolha de quem assiste, do começo; no fim, volta a ficar mudo.
   Quem pede menos movimento no aparelho vê a capa e decide se quer tocar.
   O arquivo só é baixado quando o vídeo chega perto da tela.
--------------------------------------------------------------------------- */

export function VideoApp({
  src,
  capa,
  descricao,
  ativo = true,
  className,
}: {
  src: string;
  capa: string;
  descricao: string;
  /** falso: fica parado, na capa ou onde estava (é o de trás no palco) */
  ativo?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);
  const [mudo, setMudo] = useState(true);
  /** a pessoa pausou (ou pede menos movimento): não toca sozinho */
  const parado = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!ativo) {
      v.pause();
      setMudo(true);
      return;
    }
    parado.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const olho = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) v.pause();
        else if (!parado.current) void v.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    olho.observe(v);
    return () => olho.disconnect();
  }, [ativo]);

  /* o React não atualiza o atributo muted depois da montagem */
  useEffect(() => {
    if (ref.current) ref.current.muted = mudo;
  }, [mudo]);

  const alternarPlay = () => {
    const v = ref.current!;
    parado.current = !v.paused;
    if (v.paused) void v.play().catch(() => {});
    else v.pause();
  };

  const alternarSom = () => {
    const v = ref.current!;
    if (mudo) {
      v.muted = false;
      v.currentTime = 0;
      parado.current = false;
      void v.play().catch(() => {});
    }
    setMudo(!mudo);
  };

  return (
    <div className={cn("relative aspect-[576/830] overflow-hidden rounded-[22px] bg-azul", className)}>
      <video
        ref={ref}
        src={src}
        poster={capa}
        muted
        playsInline
        loop={mudo}
        preload="none"
        aria-label={descricao}
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
        onEnded={() => {
          setMudo(true);
          ref.current!.muted = true;
          void ref.current!.play().catch(() => {});
        }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className={cn("absolute inset-x-2.5 top-2.5 flex justify-between [&_button]:size-11", !ativo && "hidden")}>
        <IconButton label={tocando ? "Pausar vídeo" : "Tocar vídeo"} onClick={alternarPlay}>
          {tocando ? <Pause /> : <Play />}
        </IconButton>
        <IconButton label={mudo ? "Ouvir com som" : "Tirar o som"} onClick={alternarSom}>
          {mudo ? <VolumeX /> : <Volume2 />}
        </IconButton>
      </div>
    </div>
  );
}
