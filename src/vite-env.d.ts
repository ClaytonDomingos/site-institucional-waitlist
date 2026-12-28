/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** endereço da API do site (/api em produção): contato de agência, e-mail e preços; sem ele, modo demonstração */
  readonly VITE_LISTA_ESPERA_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
