import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// One typeface for the whole site, bundled locally (works offline)
import "@fontsource/pixelify-sans/400.css";
import "@fontsource/pixelify-sans/700.css";
import App from "./App.jsx";
import "./base.css";
import "./home.css";
import "./village.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
