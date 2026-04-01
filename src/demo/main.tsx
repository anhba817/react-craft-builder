import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { DemoApp } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DemoApp />
  </StrictMode>,
);
