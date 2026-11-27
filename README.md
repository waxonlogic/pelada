# Pelada

Organizar o futebol da semana pelo grupo de WhatsApp é uma bagunça: lista copiada e colada, gente que confirma e some, ninguém sabe se vai chover e o sorteio dos times sempre dá briga.

O **Pelada** resolve isso. Quem organiza marca o jogo (local, horário, vagas e valor), a galera confirma presença com um clique e quem passa do limite entra automaticamente na lista de reservas. O app mostra a previsão do tempo para o horário exato do jogo e sorteia os times, separando os goleiros.

**Aplicação publicada:** https://pelada-indol.vercel.app
**API publicada:** https://pelada-api-i3ki.onrender.com
**Repositório:** https://github.com/waxonlogic/pelada

## Funcionalidades

- Cadastro e login (senha criptografada com bcrypt e sessão com JWT), com a posição do jogador (linha ou goleiro)
- CRUD de partidas: marcar, listar, editar e cancelar (só quem criou o jogo pode editar ou cancelar)
- Confirmar e desistir da presença, com lista de reservas automática quando as vagas acabam
- Previsão do tempo para o dia e o horário do jogo (API externa Open-Meteo)
- Sorteio de 2 a 4 times, distribuindo os goleiros entre eles

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | React 19 + Vite |
| Backend | Node.js + Express 5 (API REST) |
| Banco de dados | PostgreSQL (Neon) em produção / MySQL em ambiente local, via Knex |
| Autenticação | JWT + bcryptjs |
| API externa | [Open-Meteo](https://open-meteo.com): geocodificação da cidade e previsão do tempo |
| Deploy | Vercel (frontend) e Render (backend) |

## Banco de dados

Três tabelas:

- **usuarios**: id, nome, email, senha, posicao, criado_em
- **partidas**: id, dono_id → usuarios, titulo, local, cidade, lat, lon, data_hora, vagas, valor, criado_em
- **confirmacoes**: id, partida_id → partidas, usuario_id → usuarios, criado_em

As tabelas são criadas automaticamente quando a API inicia. O script `api/banco.sql` tem a mesma estrutura em MySQL.

## Rotas da API

| Método | Rota | Descrição | Login |
|---|---|---|---|
| POST | `/auth/cadastro` | Cria uma conta | |
| POST | `/auth/login` | Entra e recebe o token | |
| GET | `/partidas` | Lista os próximos jogos | ✔ |
| GET | `/partidas/:id` | Detalhes do jogo e lista de confirmados | ✔ |
| GET | `/partidas/:id/clima` | Previsão do tempo para o horário do jogo | ✔ |
| POST | `/partidas` | Marca um jogo | ✔ |
| PUT | `/partidas/:id` | Edita um jogo (só quem criou) | ✔ |
| DELETE | `/partidas/:id` | Cancela um jogo (só quem criou) | ✔ |
| POST | `/partidas/:id/confirmar` | Confirma a presença | ✔ |
| DELETE | `/partidas/:id/confirmar` | Cancela a presença | ✔ |

## Como executar localmente

Requisitos: Node.js 20 ou superior e MySQL (o XAMPP serve).

1. Crie o banco `pelada` no phpMyAdmin (ou rode `api/banco.sql`).
2. Inicie a API:
   ```bash
   cd api
   npm install
   npm run dev
   ```
   A API fica em `http://localhost:8001`.
3. Em outro terminal, inicie o frontend:
   ```bash
   cd web
   npm install
   npm run dev
   ```
   Acesse `http://localhost:5173`.

## Deploy

1. **Banco (Neon):** crie um projeto em [neon.tech](https://neon.tech) e copie a *connection string*.
2. **API (Render):** crie um *Web Service* a partir do repositório com estas configurações:
   - Root Directory: `api`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Variáveis de ambiente: `DATABASE_URL` (a string do Neon) e `JWT_SECRET` (uma frase longa qualquer)
3. **Frontend (Vercel):** importe o repositório com estas configurações:
   - Root Directory: `web`
   - Framework: Vite
   - Variável de ambiente: `VITE_API_URL` (a URL da API no Render, sem barra no final)

> No plano gratuito do Render, a API "dorme" depois de um tempo sem uso e leva cerca de 1 minuto para acordar. Abra o site alguns minutos antes da apresentação.