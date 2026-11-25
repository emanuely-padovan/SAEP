require('dotenv').config();

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

function criptografarCpf(texto) {
    const chave = Buffer.from(process.env.CRIPTO_CHAVE, 'utf-8');
    const iv = Buffer.from(process.env.CRIPTO_IV, 'utf-8');
    const cifra = crypto.createCipheriv('aes-256-cbc', chave, iv);

    return cifra.update(texto, 'utf8', 'hex') + cifra.final('hex');
};

const senhaHash = bcrypt.hashSync('123456', 10);
const cpf1 = criptografarCpf('12345678901');
const cpf2 = criptografarCpf('13345678901');
const cpf3 = criptografarCpf('12445678901');

function sql(valor) {
    if(valor === null || valor === undefined) {
        return 'NULL';
    };
    return `'${String(valor).replace(/'/g, "''")}'`;
};

const script = `
CREATE DATABASE IF NOT EXISTS fisio_db;
USE fisio_db;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL
);

CREATE TABLE pacientes (
    id_paciente INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(255) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(100)
);

CREATE TABLE planoTratamento (
    id_plano_tratamento INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(100),
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id_paciente)
);

CREATE TABLE agendamentos (
    id_agendamento INT AUTO_INCREMENT PRIMARY KEY,
    plano_tratamento_id INT NOT NULL,
    servico VARCHAR(200) NOT NULL,
    data_agendamento DATETIME,
    FOREIGN KEY (plano_tratamento_id) REFERENCES planoTratamento(id_plano_tratamento)
);

INSERT INTO usuarios (nome, email, senha_hash) VALUES
    ('Administrador', 'admin@fisio.com', '${senhaHash}'),
    ('Carlos', 'carlos@fisio.com', '${senhaHash}'),
    ('Jaqueline', 'jaqueline@fisio.com', '${senhaHash}');

INSERT INTO pacientes (nome, cpf, telefone, email) VALUES 
    ('Ana Laura', '${cpf1}', '(11) 90000-1111', 'ana@gmail.com'),
    ('Joaquim', '${cpf2}', '(11) 90000-1112', 'joaquim@gmail.com'),
    ('Laura', '${cpf3}', '(11) 90000-1113', 'laura@gmail.com');

INSERT INTO planoTratamento (paciente_id, nome, descricao) VALUES
    ('1', 'Cinesioterapia', 'Exercícios terapêuticos para ganho de força, mobilidade e alongamento'),
    ('2', 'Terapia manual', 'Mobilizações articulares, manipulações e liberação'),
    ('3', 'Eletrofototermoterapia', 'Uso de correntes elétricas, ultrassom e laser de baixa intensidade para controlar a dor e inflamação');

INSERT INTO agendamentos (plano_tratamento_id, servico, data_agendamento) VALUES
    ('1', 'Cinesiotopia', '2026-11-05 09:00:00'),
    ('2', 'Terapia manual', '2026-11-06 10:00:00'),
    ('3', 'Eletrofototermoterapia', '2026-11-07 09:00:00');
`

const caminho_saida = path.join(__dirname, 'database', 'script.sql');
fs.writeFileSync(caminho_saida, script, 'utf8');
console.log(`Arquivo gerado em: ${caminho_saida}`);