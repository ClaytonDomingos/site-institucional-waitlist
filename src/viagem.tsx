import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Viagem } from "@/pages/Viagem";
import "./index.css";

/* A página de anúncio (/lp), separada do site: não carrega a maquete nem as outras seções. */
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Viagem />
  </StrictMode>,
);
