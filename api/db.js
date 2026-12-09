const knex = require("knex") // biblioteca que monta os comandos SQL

// conexão com o banco: na hospedagem usa o postgres do Neon, no meu pc usa o mysql localmente
const conn = process.env.DATABASE_URL
  ? knex({
      client: "pg",
      connection: { connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } },
    })
  : knex({
      client: "mysql2",
      connection: { host: "127.0.0.1", port: 3306, user: "root", password: process.env.DB_PASSWORD || "", database: "pelada" },
    })

// cria as tabelas quando a API liga mas sío se ainda não existirem
async function prepararBanco() {
  // usuario quem usa o sistema
  if (!(await conn.schema.hasTable("usuarios"))) {
    await conn.schema.createTable("usuarios", (t) => {
      t.increments("id")
      t.string("nome", 80).notNullable()
      t.string("email", 120).notNullable().unique()
      t.string("senha", 100).notNullable()
      t.string("posicao", 10).notNullable().defaultTo("linha")
      t.timestamp("criado_em").defaultTo(conn.fn.now())
    })
  }

  // partidas com os jogos marcados
  if (!(await conn.schema.hasTable("partidas"))) {
    await conn.schema.createTable("partidas", (t) => {
      t.increments("id")
      t.integer("dono_id").unsigned().notNullable().references("usuarios.id").onDelete("CASCADE")
      t.string("titulo", 80).notNullable()
      t.string("local", 120).notNullable()
      t.string("cidade", 120).notNullable()
      t.float("lat")
      t.float("lon")
      t.string("data_hora", 16).notNullable()
      t.integer("vagas").notNullable()
      t.decimal("valor", 6, 2).defaultTo(0)
      t.timestamp("criado_em").defaultTo(conn.fn.now())
    })
  }

  // confirmações de quem vai em qual jogo 
  if (!(await conn.schema.hasTable("confirmacoes"))) {
    await conn.schema.createTable("confirmacoes", (t) => {
      t.increments("id")
      t.integer("partida_id").unsigned().notNullable().references("partidas.id").onDelete("CASCADE")
      t.integer("usuario_id").unsigned().notNullable().references("usuarios.id").onDelete("CASCADE")
      t.timestamp("criado_em").defaultTo(conn.fn.now())
      t.unique(["partida_id", "usuario_id"])
    })
  }
}

module.exports = { conn, prepararBanco } // deixa o index.js usar a conexão e a função
