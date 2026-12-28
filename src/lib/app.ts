import { URL_CADASTRO } from "@/conteudo/site";

/** Leva ao cadastro do app (os botões "Criar conta grátis"). Em link de texto, use <a href={URL_CADASTRO}>. */
export const irParaCadastro = () => window.location.assign(URL_CADASTRO);
