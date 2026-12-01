import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { installAntiTamper } from "./lib/security";

installAntiTamper();

createRoot(document.getElementById("root")!).render(<App />);
