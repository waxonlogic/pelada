// formulário de marcar e editar pelada

import { useState } from "react"
import { api } from "./api"
import Modal from "./Modal"

// valores iniciais quando é um jogo novo
const VAZIA = { titulo: "", local: "", cidade: "", data_hora: "", vagas: 14, valor: "" }

export default function FormPartida({ partida, onFechar, onSalvo }) {
  const editando = Boolean(partida.id)
  const [form, setForm] = useState(editando ? partida : VAZIA)
  const [erro, setErro] = useState("")
  const [salvando, setSalvando] = useState(false)

  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // editando manda PU, jogo novo manda POST
  async function salvar(e) {
    e.preventDefault()
    setErro("")
    setSalvando(true)
    try {
      await api(editando ? `/partidas/${partida.id}` : "/partidas", {
        method: editando ? "PUT" : "POST",
        body: form,
      })
      onSalvo()
      onFechar()
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <Modal onFechar={onFechar}>
      <h2>{editando ? "Editar pelada" : "Marcar pelada"}</h2>

      <form className="formulario" onSubmit={salvar}>
        <label className="inteiro">
          Nome do jogo
          <input name="titulo" placeholder="Pelada de quinta" value={form.titulo} onChange={mudar} required />
        </label>
        <label>
          Local
          <input name="local" placeholder="Quadra do Sesc" value={form.local} onChange={mudar} required />
        </label>
        {/* a cidade vira latitude/longitude na API, pra buscar a previsão do tempo */}
        <label>
          Cidade
          <input name="cidade" placeholder="Porto Alegre" value={form.cidade} onChange={mudar} required />
        </label>
        <label className="inteiro">
          Dia e hora
          <input name="data_hora" type="datetime-local" value={form.data_hora} onChange={mudar} required />
        </label>
        <label>
          Vagas
          <input name="vagas" type="number" min="2" max="40" value={form.vagas} onChange={mudar} required />
        </label>
        <label>
          Valor por pessoa (R$)
          <input name="valor" type="number" min="0" step="0.5" placeholder="0" value={form.valor} onChange={mudar} />
        </label>

        {erro && <p className="erro inteiro">{erro}</p>}

        <div className="acoes inteiro">
          <button type="button" className="botao-texto" onClick={onFechar}>Cancelar</button>
          <button className="botao" disabled={salvando}>{salvando ? "Salvando…" : "Salvar"}</button>
        </div>
      </form>
    </Modal>
  )
}
