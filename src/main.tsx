import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerServiceWorker } from "./registerSW";
import { preventZoom } from "./preventZoom";

createRoot(document.getElementById("root")!).render(<App />);
registerServiceWorker();
preventZoom();
