import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Fonts are bundled rather than fetched from Google, so the page needs no third party
// to look right (the Spotify player is the one exception).
import "@fontsource-variable/eb-garamond/wght.css";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import App from "./App.tsx";
import { countOutgoingClicks } from "./analytics";
import "./index.css";

countOutgoingClicks();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
