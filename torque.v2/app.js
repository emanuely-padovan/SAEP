require("dotenv").config();

const fs = require("fs");
const path = require("path");

const express = require("express");
const mysql = require("mysql2/promise");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const cookieparser = require("cookie-parser");

const Mustache = require("mustache");

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(cookieparser());
app.use((req, res, next) => {
  const metodo = String(req.body?._method || "").toUpperCase();
  if (req.method === "POST" && ["PUT", "DELETE"].includes(metodo)) {
    req.method = metodo;
  }
  next();
});

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true,
});

// =================================== FUNÇÕES INICIAIS =================================== //
function mostrar(nome, dados = {}) {
  const arquivo = path.join(__dirname, "pages", `${nome}.html`);
  return Mustache.render(fs.readFileSync(arquivo, "utf-8"), dados);
}

function criptografar(texto) {
  const cifra = crypto.createCipheriv(
    "aes-256-cbc",
    process.env.CRYPTO_CHAVE,
    process.env.CRYPTO_IV,
  );
  return cifra.update(texto, "utf-8", "hex") + cifra.final("hex");
}

function descriptografar(texto) {
  const decifra = crypto.createDecipheriv(
    "aes-256-cbc",
    process.env.CRYPTO_CHAVE,
    process.env.CRYPTO_IV,
  );
  return decifra.update(texto, "hex", "utf-8") + decifra.final("utf-8");
}

async function excluir(res, tabela, id, volta, motivo) {
  try {
    await db.query(`DELETE FROM ${tabela} WHERE id = ?`, [id]);
    res.redirect(volta);
  } catch (erro) {
    if (erro.code === "ER_ROW_IS_REFERENCED_2") {
      return res
        .status(409)
        .send(
          `<p> Não foi possível excluir: ${motivo} </p> <p><a href="${volta}"> Voltar </a> </p>`,
        );
    }
    console.error(erro);
    res
      .status(500)
      .send(
        `<p> Erro ao excluir. </p> <p><a href="${volta}"> Voltar </a> </p>`,
      );
  }
}

async function mostrarSessoes(req, res, erro = "") {
  const [sessoes] = await db.query("SELECT * FROM sessoes");
  const [listaClientes] = await db.query("SELECT id, nome FROM clientes");
  const editar = sessoes.find((s) => String(s.id) === req.query.editar);
  const clientes = listaClientes.map((cliente) => ({
    ...cliente,
    selecionado: editar && cliente.id === editar.cliente_id ? "selected" : "",
  }));
  res.send(
    mostrar("sessoes", {
      sessoes,
      clientes,
      erro,
      editando: Boolean(editar),
      acao: editar ? `/sessoes/${editar.id}` : "/sessoes",
      form: editar || {},
    }),
  );
}

// =================================== LOGIN =================================== //
app.get("/", (req, res) => res.send(mostrar("login")));

app.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  const [usuarios] = await db.query("SELECT * FROM usuarios WHERE email = ?", [
    email,
  ]);
  const usuario = usuarios[0];
  if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
    return res.send(mostrar("login", { erro: "E-mail ou senha inválidos." }));
  }
  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
  res.cookie("token", token, { httpOnly: true });
  res.redirect("/principal");
});

app.post("/sair", (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
});

app.use((req, res, next) => {
  try {
    req.usuario = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    next();
  } catch (erro) {
    res.redirect("/");
  }
});

app.get("/principal", (req, res) =>
  res.send(mostrar("principal", { nome: req.usuario.nome })),
);

// =================================== CLIENTES =================================== //
app.get("/clientes", async (req, res) => {
  const busca = req.query.busca || "";
  const [lista] = await db.query("SELECT * FROM clientes WHERE nome LIKE ?", [
    `%${busca}%`,
  ]);
  const clientes = lista.map((cliente) => ({
    ...cliente,
    cpf: descriptografar(cliente.cpf),
  }));
  const editar = clientes.find(
    (cliente) => String(cliente.id) === req.query.editar,
  );
  res.send(
    mostrar("clientes", {
      busca,
      clientes,
      editando: Boolean(editar),
      acao: editar ? `/clientes/${editar.id}` : "/clientes",
      form: editar || {},
    }),
  );
});

app.post("/clientes", async (req, res) => {
  const { nome, cpf, telefone, email } = req.body;
  await db.query(
    "INSERT INTO clientes (nome, cpf, telefone, email) VALUES (?, ?, ?, ?)",
    [nome, criptografar(cpf), telefone, email],
  );
  res.redirect("/clientes");
});

app.put("/clientes/:id", async (req, res) => {
  const { nome, cpf, telefone, email } = req.body;
  await db.query(
    "UPDATE clientes SET nome = ?, cpf = ?, telefone = ?, email = ? WHERE id = ?",
    [nome, criptografar(cpf), telefone, email, req.params.id],
  );
  res.redirect("/clientes");
});

app.delete("/clientes/:id", async (req, res) => {
  await excluir(
    res,
    "clientes",
    req.params.id,
    "/clientes",
    "O cliente já possuí veículos cadastrados.",
  );
});

// =================================== SESSÕES =================================== //
app.get("/sessoes", (req, res) => mostrarSessoes(req, res));

app.post("/sessoes", async (req, res) => {
  const { cliente_id, tipo, regiao, referencia} = req.body;
  if (!cliente_id) {
    return mostrarSessoes(req, res, "Cliente ID é obrigatório.");
  }
  await db.query(
    "INSERT INTO sessoes (cliente_id, tipo, regiao, referencia) VALUES (?, ?, ?, ?)",
    [cliente_id, tipo, regiao, referencia || null],
  );
  res.redirect("/sessoes");
});

app.put("/sessoes/:id", async (req, res) => {
  const { cliente_id, tipo, regiao, referencia } = req.body;
  if (!cliente_id)
    return mostrarSessoes(req, res, "ID do cliente é obrigatório.");
  await db.query(
    "UPDATE sessoes SET cliente_id = ?, tipo = ?, regiao = ?, referencia = ? WHERE id = ?",
    [cliente_id, tipo, regiao, referencia || null, req.params.id],
  );
  res.redirect("/sessoes");
});

app.delete("/sessoes/:id", async (req, res) => {
  await excluir(
    res,
    "sessoes",
    req.params.id,
    "/sessoes",
    "A sessão possui agendamentos.",
  );
});

// =================================== AGENDAMENTOS =================================== //
app.get("/agendamentos", async (req, res) => {
  const [lista] = await db.query(
    "SELECT agendamentos.*, sessoes.tipo, sessoes.regiao, sessoes.referencia, clientes.nome AS cliente_nome FROM agendamentos JOIN sessoes ON sessoes.id = agendamentos.cliente_id JOIN clientes ON clientes.id = sessoes.cliente_id ORDER BY agendamentos.data_agendamento",
  );
  const [sessoes] = await db.query("SELECT * FROM sessoes");
  const agendamentos = lista.map((a) => ({
    ...a,
    data_br: new Date(a.data_agendamento).toLocaleString("pt-BR"),
    data_input: a.data_agendamento.slice(0, 16).replace(" ", "T"),
  }));
  res.send(mostrar("agendamentos", { agendamentos, sessoes }));
});

app.post("/agendamentos", async (req, res) => {
  const { sessao_id, data_agendamento, servico } = req.body;
  await db.query(
    "INSERT INTO agendamentos (sessao_id, data_agendamento, servico) VALUES (?, ?, ?)",
    [sessao_id, data_agendamento.replace("T", " "), servico],
  );
  res.redirect("/agendamentos");
});

app.put("/agendamentos/:id", async (req, res) => {
  await db.query("UPDATE agendamentos SET data_agendamento = ? WHERE id = ?", [
    req.body.data_agendamento.replace("T", " "),
    req.params.id,
  ]);
  res.redirect("/agendamentos");
});

app.delete("/agendamentos/:id", async (req, res) => {
  await excluir(res, "agendamentos", req.params.id, "/agendamentos", " ");
});

// =================================== BANCO DE DADOS =================================== //
const porta = process.env.PORT || 3000;
app.listen(porta, () =>
  console.log(`Tatoo rodando em http://localhost:${porta}`),
);
