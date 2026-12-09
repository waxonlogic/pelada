import { defineConfig } from "vite" // função do vite para escrever a configuração
import react from "@vitejs/plugin-react" // plugin que faz o vite entender React (jsx)

// configuração do vite: só liga o plugin do React
export default defineConfig({
  plugins: [react()],
})
