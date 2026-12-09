import { createRoot } from "react-dom/client" // função do React que coloca o site dentro do HTML
import App from "./App" // componente principal que decide login ou mural
import "./style.css"

createRoot(document.getElementById("root")).render(<App />)
