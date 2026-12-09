import { useEffect, useState } from "react"
import { api } from "./api"

const TEMPO = [
  [0, "☀️", "Céu limpo"],
  [3, "⛅", "Nublado"],
  [48, "🌫️", "Neblina"],
  [67, "🌧️", "Chuva"],
  [77, "🌨️", "Neve"],
  [82, "🌦️", "Pancadas"],
  [99, "⛈️", "Trovoada"],
]

export default function Clima({ partidaId }) {
  const [clima, setClima] = useState(null)

  // quando o card aparece, busca a previsão desse jogo na API
  useEffect(() => {
    api(`/partidas/${partidaId}/clima`).then(setClima).catch(() => setClima({ disponivel: false }))
  }, [partidaId])

  if (!clima) return <span className="clima sutil">Olhando o céu…</span>
  if (!clima.disponivel) return <span className="clima sutil">Previsão sai até 2 semanas antes</span>

  const [, icone, texto] = TEMPO.find(([max]) => clima.codigo <= max)
  return (
    // se a chance de chuva for 60% ou mais, fica destacado
    <span className={`clima ${clima.chuva >= 60 ? "alerta" : ""}`}>
      {icone} {texto}, {clima.temperatura}° · {clima.chuva}% de chuva
    </span>
  )
}
