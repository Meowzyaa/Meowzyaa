import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Fonts are bundled rather than fetched from Google: the wordmark is sized for
// Unbounded's width, and a different fallback would change how much it fills.
import "@fontsource-variable/unbounded/wght.css";
import "@fontsource-variable/figtree/wght.css";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
