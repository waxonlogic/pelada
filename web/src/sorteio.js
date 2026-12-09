// cores dos coletes, nome do time e cor
const COLETES = [
  ["Amarelo", "#f2c230"],
  ["Azul", "#2f6fd6"],
  ["Laranja", "#e8742c"],
  ["Sem colete", "#e8e3d6"],
]

// embaralha a lista sem mexer na original
const embaralhar = (lista) => [...lista].sort(() => Math.random() - 0.5)

export function sortear(jogadores, quantidade) {
  const times = COLETES.slice(0, quantidade).map(([nome, cor]) => ({ nome, cor, jogadores: [] }))
  const goleiros = embaralhar(jogadores.filter((j) => j.posicao === "goleiro"))
  const linha = embaralhar(jogadores.filter((j) => j.posicao !== "goleiro"))

  // goleiros entram primeiro para cada time ficar com um
  ;[...goleiros, ...linha].forEach((j, i) => times[i % quantidade].jogadores.push(j))
  return times
}
