import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppProvider } from "@/lib/store";
import { Inicio } from "@/pages/Inicio";
import { ContatoAgencia } from "@/components/ContatoAgencia";
import "./index.css";

/* A página e, por cima dela, o contato de agência. */
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProvider>
      <Inicio />
      <ContatoAgencia />
    </AppProvider>
  </StrictMode>,
);
