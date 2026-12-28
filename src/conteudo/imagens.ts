/* ---------------------------------------------------------------------------
   TODAS as URLs de imagem do site. Fotos do Unsplash (images.unsplash.com,
   Licença Unsplash: uso comercial livre, sem atribuição obrigatória),
   validadas com curl (200) e conferidas visualmente. As capas dos destinos
   e as fotos das atrações são as mesmas do app
   (clayton-ari-meu-guia/src/mocks/images.ts).
   Nunca use source.unsplash.com (descontinuado).
--------------------------------------------------------------------------- */

const U = "https://images.unsplash.com/photo-";

/** foto recortada; `h` fixa a proporção (senão, mantém a original) */
export const foto = (id: string, w = 1200, h?: number) => `${U}${id}?w=${w}${h ? `&h=${h}` : ""}&q=80&auto=format&fit=crop`;

/** foto pequena de uma atração do roteiro de exemplo (id vindo de exemplo-paris.ts) */
export const fotoAtracao = (id: string, w = 440) => foto(id, w);
