import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("app")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
import "@fontsource/aref-ruqaa/arabic-700.css";
import "./paper.css";
import "./studio.css";
