import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Page from "./App";
import "./styles/globals.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Orbit Finance root element is missing.");
}

createRoot(root).render(
  <StrictMode>
    <Page />
  </StrictMode>,
);
