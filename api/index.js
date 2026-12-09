const express = require("express") 
const cors = require("cors") 
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const createError = require("http-errors")
const { conn, prepararBanco } = require("./db")

const PORT = process.env.PORT || 8001 // no Render(hospedar a api no onrender) a porta vem dele, no pc local é 8001
const SEGREDO = process.env.JWT_SECRET || "segredo-local"

const api = express()
api.use(cors())
api.use(express.json())

const novoId = (r) => r?.id ?? r
const hoje = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" })

// cria o token do login que vale 7 dias
function gerarSessao(u) {
  const usuario = { id: u.id, nome: u.nome, email: u.email, posicao: u.posicao }
  return { token: jwt.sign(usuario, SEGREDO, { expiresIn: "7d" }), usuario }
}

// "porteiro" das rotas: só deixa passar quem tem token válido
function autenticar(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "")
  try {
    req.usuario = jwt.verify(token, SEGREDO)
    next()
  } catch {
    next(createError(401, "Faça login para continuar"))
  }
}

// API externa: transforma o nome da cidade em latitude e longitude pra pegar a cidade
async function localizar(cidade) {
  const nome = encodeURIComponent(cidade.split(",")[0].trim())
  const resp = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${nome}&count=1&language=pt&countryCode=BR`)
  const { results } = await resp.json()
  if (!results) throw createError(400, "Não encontramos essa cidade")
  const [c] = results
  return { cidade: `${c.name}, ${c.admin1}`, lat: c.latitude, lon: c.longitude }
}

async function montarPartida(body) {
  const { titulo, local, cidade, data_hora, vagas, valor } = body
  if (!titulo || !local || !cidade || !data_hora || !vagas) throw createError(400, "Preencha todos os campos")
  if (vagas < 2) throw createError(400, "Pelada precisa de pelo menos 2 vagas")

  return {
    titulo,
    local,
    data_hora: data_hora.slice(0, 16),
    vagas: Number(vagas),
    valor: Number(valor) || 0,
    ...(await localizar(cidade)),
  }
}

// busca um jogo junto com o nome de quem marcou
async function buscarPartida(id) {
  const partida = await conn("partidas")
    .join("usuarios", "partidas.dono_id", "usuarios.id")
    .select("partidas.*", "usuarios.nome as dono")
    .where("partidas.id", id)
    .first()
  if (!partida) throw createError(404, "Pelada não encontrada")
  return partida
}

// regra: só quem criou o jogo pod editar ou cancelar
async function partidaDoDono(req) {
  const partida = await buscarPartida(req.params.id)
  if (partida.dono_id !== req.usuario.id) throw createError(403, "Só quem marcou a pelada pode alterar")
  return partida
}

api.get("/", (req, res) => {
  res.json({ resposta: "API do Pelada" })
})

// parte de login

// cadastro
api.post("/auth/cadastro", async (req, res) => {
  const { nome, email, senha, posicao = "linha" } = req.body
  if (!nome || !email || !senha) throw createError(400, "Preencha todos os campos")
  if (senha.length < 6) throw createError(400, "A senha precisa ter ao menos 6 caracteres")

  const existe = await conn("usuarios").where({ email }).first()
  if (existe) throw createError(409, "Este e-mail já tem conta")

  const hash = await bcrypt.hash(senha, 10)
  const [r] = await conn("usuarios").insert({ nome, email, senha: hash, posicao }).returning("id")
  res.status(201).json(gerarSessao({ id: novoId(r), nome, email, posicao }))
})

// login
api.post("/auth/login", async (req, res) => {
  const { email, senha } = req.body
  const usuario = await conn("usuarios").where({ email }).first()
  if (!usuario || !(await bcrypt.compare(senha || "", usuario.senha))) {
    throw createError(401, "E-mail ou senha incorretos")
  }
  res.json(gerarSessao(usuario))
})

// partidas e o CRUD

// lista os proximos jogos com quantos confirmaram
api.get("/partidas", autenticar, async (req, res) => {
  const partidas = await conn("partidas")
    .join("usuarios", "partidas.dono_id", "usuarios.id")
    .leftJoin("confirmacoes", "confirmacoes.partida_id", "partidas.id")
    .where("partidas.data_hora", ">=", hoje())
    .groupBy("partidas.id", "usuarios.nome")
    .select("partidas.*", "usuarios.nome as dono")
    .count("confirmacoes.id as confirmados")
    .orderBy("partidas.data_hora")

  const minhas = await conn("confirmacoes").where({ usuario_id: req.usuario.id }).pluck("partida_id")
  res.json(partidas.map((p) => ({ ...p, confirmados: Number(p.confirmados), vou: minhas.includes(p.id) })))
})

api.get("/partidas/:id", autenticar, async (req, res) => {
  const partida = await buscarPartida(req.params.id)
  const jogadores = await conn("confirmacoes")
    .join("usuarios", "confirmacoes.usuario_id", "usuarios.id")
    .where("confirmacoes.partida_id", partida.id)
    .select("usuarios.id", "usuarios.nome", "usuarios.posicao")
    .orderBy("confirmacoes.id")
  res.json({ ...partida, jogadores })
})

// API externa de previsão do tempo pro dia e hora do jogo
api.get("/partidas/:id/clima", autenticar, async (req, res) => {
  const p = await buscarPartida(req.params.id)
  const dia = p.data_hora.slice(0, 10)
  const resp = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}` +
      `&hourly=temperature_2m,precipitation_probability,weather_code` +
      `&timezone=America%2FSao_Paulo&start_date=${dia}&end_date=${dia}`
  )
  if (!resp.ok) return res.json({ disponivel: false })

  const { hourly } = await resp.json()
  const i = hourly.time.indexOf(p.data_hora.slice(0, 13) + ":00")
  if (i < 0) return res.json({ disponivel: false })

  res.json({
    disponivel: true,
    temperatura: Math.round(hourly.temperature_2m[i]),
    chuva: hourly.precipitation_probability[i] ?? 0,
    codigo: hourly.weather_code[i],
  })
})

// cria o jogo e já confirma quem criou
api.post("/partidas", autenticar, async (req, res) => {
  const dados = await montarPartida(req.body)
  const [r] = await conn("partidas").insert({ ...dados, dono_id: req.usuario.id }).returning("id")
  const id = novoId(r)
  await conn("confirmacoes").insert({ partida_id: id, usuario_id: req.usuario.id })
  res.status(201).json({ resposta: "Pelada marcada", id })
})

// edita o jogo (só o dono)
api.put("/partidas/:id", autenticar, async (req, res) => {
  await partidaDoDono(req)
  await conn("partidas").where({ id: req.params.id }).update(await montarPartida(req.body))
  res.json({ resposta: "Pelada atualizada" })
})

// cancela o jogo (só o dono)
api.delete("/partidas/:id", autenticar, async (req, res) => {
  await partidaDoDono(req)
  await conn("partidas").where({ id: req.params.id }).delete()
  res.json({ resposta: "Pelada cancelada" })
})

api.post("/partidas/:id/confirmar", autenticar, async (req, res) => {
  const partida = await buscarPartida(req.params.id)
  const ja = await conn("confirmacoes").where({ partida_id: partida.id, usuario_id: req.usuario.id }).first()
  if (ja) throw createError(409, "Você já está na lista")
  await conn("confirmacoes").insert({ partida_id: partida.id, usuario_id: req.usuario.id })
  res.status(201).json({ resposta: "Presença confirmada" })
})

api.delete("/partidas/:id/confirmar", autenticar, async (req, res) => {
  const removidas = await conn("confirmacoes")
    .where({ partida_id: req.params.id, usuario_id: req.usuario.id })
    .delete()
  if (!removidas) throw createError(404, "Você não estava na lista")
  res.json({ resposta: "Presença cancelada" })
})

api.use((err, req, res, next) => {
  if (!err.expose) console.error(err)
  res.status(err.status || 500).json({ erro: err.expose ? err.message : "Erro no servidor" })
})

// prepara o banco e liga o server
prepararBanco().then(() => {
  api.listen(PORT, () => console.log(`API rodando na porta ${PORT}`))
})
