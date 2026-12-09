// campo de futebol na tela de login com as bolinhas

import { useState } from "react"
import { api } from "./api"

const JOGADORES = [
  [12, 50, "a"], [28, 22, "a"], [30, 50, "a"], [24, 66, "a"], [44, 38, "a"],
  [88, 50, "b"], [72, 26, "b"], [70, 56, "b"], [78, 68, "b"], [57, 64, "b"],
]

export default function Entrada({ onEntrar }) {
  const [modo, setModo] = useState("login")
  const [form, setForm] = useState({ nome: "", email: "", senha: "", posicao: "linha" })
  const [erro, setErro] = useState("")
  const [carregando, setCarregando] = useState(false)

  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  //envia pro /auth/login ou /auth/cadastro dependendo da aba
  async function enviar(e) {
    e.preventDefault()
    setErro("")
    setCarregando(true)
    try {
      onEntrar(await api(`/auth/${modo}`, { method: "POST", body: form }))
    } catch (err) {
      setErro(err.message)
      setCarregando(false)
    }
  }

  return (
    <main className="entrada">
      {/* lado esquerdo: o campo de futebol desenhado só com o CSS */}
      <section className="campo">
        <div className="linhas" />
        {JOGADORES.map(([x, y, time], i) => (
          <span key={i} className={`jogador ${time}`} style={{ left: `${x}%`, top: `${y}%` }} />
        ))}
        <p className="logo">Pelada</p>
        <h1>
          Quinta, 19h.<br />
          <mark>Tá dentro?</mark>
        </h1>
      </section>

      <section className="entrada-form">
        <form onSubmit={enviar}>
          <div className="abas">
            <button type="button" className={modo === "login" ? "ativa" : ""} onClick={() => setModo("login")}>
              Entrar
            </button>
            <button type="button" className={modo === "cadastro" ? "ativa" : ""} onClick={() => setModo("cadastro")}>
              Criar conta
            </button>
          </div>

          <h2>{modo === "login" ? "Bora pro jogo" : "Entra pro time"}</h2>

          {modo === "cadastro" && (
            <>
              <label>
                Nome ou apelido
                <input name="nome" value={form.nome} onChange={mudar} required />
              </label>
              <div>
                <span className="rotulo">Você joga de</span>
                <div className="segmentos">
                  {["linha", "goleiro"].map((p) => (
                    <button key={p} type="button" className={form.posicao === p ? "ativo" : ""} onClick={() => setForm({ ...form, posicao: p })}>
                      {p === "linha" ? "Linha" : "Goleiro"}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          <label>
            E-mail
            <input name="email" type="email" value={form.email} onChange={mudar} required />
          </label>
          <label>
            Senha
            <input name="senha" type="password" value={form.senha} onChange={mudar} minLength={6} required />
          </label>

          {erro && <p className="erro">{erro}</p>}

          <button className="botao" disabled={carregando}>
            {carregando ? "Aquecendo…" : modo === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>
      </section>
    </main>
  )
}
