import { useState } from "react"
import Entrada from "./Entrada"
import Mural from "./Mural"

export default function App() {
  const [usuario, setUsuario] = useState(() => JSON.parse(localStorage.getItem("usuario")))

  function entrar({ token, usuario }) {
    localStorage.setItem("token", token)
    localStorage.setItem("usuario", JSON.stringify(usuario))
    setUsuario(usuario)
  }

  function sair() {
    localStorage.clear()
    setUsuario(null)
  }

  return usuario ? <Mural usuario={usuario} onSair={sair} /> : <Entrada onEntrar={entrar} />
}
