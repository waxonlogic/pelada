const URL_API = import.meta.env.VITE_API_URL || "http://localhost:8001"

export async function api(caminho, opcoes = {}) {
  const token = localStorage.getItem("token")
  const resp = await fetch(URL_API + caminho, {
    method: opcoes.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: opcoes.body && JSON.stringify(opcoes.body),
  })
  const dados = await resp.json()

  if (resp.status === 401 && token) {
    localStorage.clear()
    location.reload()
  }
  if (!resp.ok) throw new Error(dados.erro || "Algo deu errado")
  return dados
}

export function formatarData(dataHora) {
  const d = new Date(dataHora)
  return {
    dia: d.getDate(),
    mes: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""),
    semana: d.toLocaleDateString("pt-BR", { weekday: "long" }),
    hora: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
  }
}

export const reais = (valor) => Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export const primeiroNome = (nome) => nome.split(" ")[0]
