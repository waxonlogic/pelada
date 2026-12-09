// janela de detalhes de um jogo

import { useEffect, useState } from "react"
import { api, formatarData, reais, primeiroNome } from "./api"
import { sortear } from "./sorteio"
import Clima from "./Clima"
import Modal from "./Modal"

// uma linha da lista de jogadores: número, nome e tag GOL se for goleiro
function Jogador({ jogador, numero }) {
  return (
    <li>
      <b>{numero}</b>
      {jogador.nome}
      {jogador.posicao === "goleiro" && <em>GOL</em>}
    </li>
  )
}

// janela de detalhes de um jogo
export default function Partida({ id, usuario, onFechar, onMudou, onEditar }) {
  const [partida, setPartida] = useState(null)
  const [quantidade, setQuantidade] = useState(2)
  const [times, setTimes] = useState(null)
  const [cancelando, setCancelando] = useState(false)
  const [erro, setErro] = useState("")

  // busca o jogo e a lista de confirmados na API
  const carregar = () => api(`/partidas/${id}`).then(setPartida)

  useEffect(() => {
    carregar()
  }, [id])

  if (!partida) {
    return <Modal onFechar={onFechar}><p className="sutil">Carregando…</p></Modal>
  }

  const { dia, mes, semana, hora } = formatarData(partida.data_hora)
  const titulares = partida.jogadores.slice(0, partida.vagas)
  const reservas = partida.jogadores.slice(partida.vagas)
  const vou = partida.jogadores.some((j) => j.id === usuario.id)
  const souDono = partida.dono_id === usuario.id
  const faltam = partida.vagas - titulares.length

  async function presenca() {
    setErro("")
    try {
      await api(`/partidas/${id}/confirmar`, { method: vou ? "DELETE" : "POST" })
      setTimes(null)
      carregar()
      onMudou()
    } catch (err) {
      setErro(err.message)
    }
  }

  async function cancelar() {
    if (!cancelando) return setCancelando(true)
    await api(`/partidas/${id}`, { method: "DELETE" })
    onMudou()
    onFechar()
  }

  return (
    <Modal onFechar={onFechar} largo>
      <p className="chamada">{semana}, {dia} de {mes} · {hora}</p>
      <h2>{partida.titulo}</h2>
      <p className="sutil">{partida.local} · {partida.cidade}</p>

      {/* clima, valor e quem marcou */}
      <div className="detalhes">
        <Clima partidaId={partida.id} />
        {Number(partida.valor) > 0 && <span>{reais(partida.valor)} por cabeça</span>}
        <span>Marcada por {primeiroNome(partida.dono)}</span>
      </div>

      {/* botão de presença e quantos faltam */}
      <div className="presenca">
        <button className={vou ? "botao-linha" : "botao-grande"} onClick={presenca}>
          {vou ? "Desistir" : "Tô dentro"}
        </button>
        <span className="sutil">
          {faltam > 0 ? `Faltam ${faltam} ${faltam === 1 ? "jogador" : "jogadores"}` : "Lista cheia, quem entrar agora fica na reserva"}
        </span>
      </div>
      {erro && <p className="erro">{erro}</p>}

      {/* lista de confirmados */}
      <h3>Confirmados <small>{titulares.length}/{partida.vagas}</small></h3>
      <ol className="lista">
        {titulares.map((j, i) => <Jogador key={j.id} jogador={j} numero={i + 1} />)}
        {faltam > 0 && <li className="aberta">+ {faltam} {faltam === 1 ? "vaga aberta" : "vagas abertas"}</li>}
      </ol>

      {reservas.length > 0 && (
        <>
          <h3>Reservas</h3>
          <ol className="lista">
            {reservas.map((j, i) => <Jogador key={j.id} jogador={j} numero={`R${i + 1}`} />)}
          </ol>
        </>
      )}

      {/* sorteio dos times */}
      <div className="sorteio">
        <h3>Sortear times</h3>
        <div>
          <select value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))}>
            {[2, 3, 4].map((n) => <option key={n} value={n}>{n} times</option>)}
          </select>
          <button className="botao" disabled={titulares.length < quantidade} onClick={() => setTimes(sortear(titulares, quantidade))}>
            {times ? "Sortear de novo" : "Sortear"}
          </button>
        </div>
      </div>

      {times && (
        <div className="times" style={{ gridTemplateColumns: `repeat(${times.length}, 1fr)` }}>
          {times.map((t) => (
            <div key={t.nome} className="time" style={{ borderColor: t.cor }}>
              <strong>{t.nome}</strong>
              <ul>
                {t.jogadores.map((j) => (
                  <li key={j.id}>{j.nome}{j.posicao === "goleiro" && <em>GOL</em>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {souDono && (
        <div className="acoes">
          <button className={`botao-texto ${cancelando ? "perigo" : ""}`} onClick={cancelar}>
            {cancelando ? "Clique de novo para cancelar o jogo" : "Cancelar pelada"}
          </button>
          <button className="botao-linha" onClick={() => onEditar(partida)}>Editar</button>
        </div>
      )}
    </Modal>
  )
}
