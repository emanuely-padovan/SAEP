require('dotenv').config();

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

function criptografar(texto) {
    const chave = Buffer.from(process.env.CRYPTO_CHAVE, 'utf8');
    const iv = Buffer.from(process.env.CRYPTO_IV, 'utf8');
    const cifra = crypto.createCipheriv('aes-256-cbc', chave, iv);

    return cifra.update(texto, 'utf8', 'hex') + cifra.final('hex');
};

const senhaHash = bcrypt.hashSync('123456', 10);
const cpf1 = criptografar('12345678912');
const cpf2 = criptografar('12345678913');
const cpf3 = criptografar('12345678914');

const script = `
CREATE DATABASE IF NOT EXISTS tatoo_db;
USE tatoo_db;

CREATE TABLE usuarios (
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    senha VARCHAR(255) NOT NULL
);

CREATE TABLE clientes (
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(255) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(100)
);

CREATE TABLE sessoes (
	id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    tipo VARCHAR(100) NOT NULL,
    regiao VARCHAR(50),
    referencia VARCHAR(50),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE agendamentos (
	id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    data_agendamento DATETIME NOT NULL,
    servico VARCHAR(100),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

INSERT INTO usuarios (nome, email, senha) VALUES
  ('Administrador', 'admin@tatoo.com', '${senhaHash}'),
  ('Aline', 'aline@tatoo.com', '${senhaHash}'),
  ('Emanuely', 'emanuely@tatoo.com', '${senhaHash}');

INSERT INTO clientes (nome, cpf, telefone, email) VALUES
  ('Ana', '${cpf1}', '(11) 90000-1111', 'ana@email.com'),
  ('Eduardo', '${cpf2}', '(11) 90000-2222', 'eduardo@email.com'),
  ('José', '${cpf3}', '(11) 90000-3333', 'jose@email.com');

INSERT INTO sessoes (cliente_id, tipo, regiao, referencia) VALUES
  (1, 'Personalizada', 'Perna', 'Sim'),
  (2, 'Personalizada', 'Costas', 'Não'),
  (3, 'Padrão', 'Panturrilha', 'Sim');

INSERT INTO agendamentos (sessao_id, data_agendamento, servico) VALUES
  (2, '2026-11-05 09:00:00', 'Sessão de criação de tatuagem personalizada'),
  (1, '2026-10-20 14:30:00', 'Sessão de tatuagem'),
  (3, '2026-10-28 08:00:00', 'Criação e sessão de tatuagem');

`;

const caminho_saida = path.join(__dirname, 'database', 'script.sql');
fs.writeFileSync(caminho_saida, script, 'utf8');
console.log(`Arquivo gerado em: ${caminho_saida}`);