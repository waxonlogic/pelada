import { useState } from "react"
import Entrada from "./Entrada" // tela de login e cadastro
import Mural from "./Mural" // tela principal com os jogos

export default function App() {
  const [usuario, setUsuario] = useState(() => JSON.parse(localStorage.getItem("usuario")))

  // chamado depois do login ou cadastro que guarda o token e o usuario
  function entrar({ token, usuario }) {
    localStorage.setItem("token", token)
    localStorage.setItem("usuario", JSON.stringify(usuario))
    setUsuario(usuario)
  }

  function sair() {
    localStorage.clear()
    setUsuario(null)
  }

  // logado mostra o mural, sennao mostra a tela de login
  return usuario ? <Mural usuario={usuario} onSair={sair} /> : <Entrada onEntrar={entrar} />
}
