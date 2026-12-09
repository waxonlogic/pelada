import { useEffect, useState } from "react"
import { api, formatarData, primeiroNome } from "./api"
import Clima from "./Clima"
import Partida from "./Partida"
import FormPartida from "./FormPartida"

// tela principal: lista dos proximos jogos 
export default function Mural({ usuario, onSair }) {
  const [partidas, setPartidas] = useState(null)
  const [aberta, setAberta] = useState(null)
  const [editando, setEditando] = useState(null)

  // busca os jogos na API
  const carregar = () => api("/partidas").then(setPartidas)

  // quando a tela abre, carrega os jogos
  useEffect(() => {
    carregar()
  }, [])

  const lista = partidas || []
  const minhas = lista.filter((p) => p.vou).length

  return (
    <>
      <header className="topo">
        <p className="logo">Pelada</p>
        <div>
          <span>{primeiroNome(usuario.nome)}{usuario.posicao === "goleiro" && " 🧤"}</span>
          <button className="botao-texto" onClick={onSair}>Sair</button>
        </div>
      </header>

      <main className="mural">
        <div className="cabecalho">
          <div>
            <h1>Próximos jogos</h1>
            <p className="sutil">
              {lista.length} {lista.length === 1 ? "pelada marcada" : "peladas marcadas"}
              {minhas > 0 && ` · você confirmou em ${minhas}`}
            </p>
          </div>
          {/* abre o formulário vazio pra marcar um jogo novo */}
          <button className="botao" onClick={() => setEditando({})}>+ Marcar pelada</button>
        </div>

        {partidas === null && <p className="sutil">Calibrando a bola…</p>}

        {partidas?.length === 0 && (
          <div className="vazio">
            <h2>Nenhum jogo marcado</h2>
            <p>Marca a primeira e chama a galera.</p>
            <button className="botao" onClick={() => setEditando({})}>Marcar pelada</button>
          </div>
        )}

        {/* um card (ingresso) para cada jogo */}
        <ul className="ingressos">
          {lista.map((p) => {
            const { dia, mes, semana, hora } = formatarData(p.data_hora)
            const lotado = p.confirmados >= p.vagas
            return (
              <li key={p.id}>
                <button className="ingresso" onClick={() => setAberta(p.id)}>
                  <span className="data">
                    <small>{semana.slice(0, 3)}</small>
                    <strong>{dia}</strong>
                    <small>{mes}</small>
                  </span>
                  <span className="info">
                    <span className="titulo">{p.titulo}</span>
                    <span className="sutil">{hora} · {p.local}</span>
                    <Clima partidaId={p.id} />
                    <span className={`vagas ${lotado ? "lotado" : ""}`}>
                      <span className="barra">
                        <i style={{ width: `${Math.min(100, (p.confirmados / p.vagas) * 100)}%` }} />
                      </span>
                      {lotado ? "Lotado" : `${p.confirmados}/${p.vagas}`}
                    </span>
                  </span>
                  {p.vou && <span className="selo">Você vai</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </main>

      {/* janela de detalhes do jogo clicado */}
      {aberta && (
        <Partida
          id={aberta}
          usuario={usuario}
          onFechar={() => setAberta(null)}
          onMudou={carregar}
          onEditar={(p) => {
            setAberta(null)
            setEditando(p)
          }}
        />
      )}
      {/* formulário de marcar ou editar */}
      {editando && <FormPartida partida={editando} onFechar={() => setEditando(null)} onSalvo={carregar} />}
    </>
  )
}
