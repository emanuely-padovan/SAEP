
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
    ('Administrador', 'admin@fisio.com', '$2b$10$kqzEB.6PwBme68j8vJrMluYChII4CdYQ/V.cXp0RgdOR4zmMD79Ly'),
    ('Carlos', 'carlos@fisio.com', '$2b$10$kqzEB.6PwBme68j8vJrMluYChII4CdYQ/V.cXp0RgdOR4zmMD79Ly'),
    ('Jaqueline', 'jaqueline@fisio.com', '$2b$10$kqzEB.6PwBme68j8vJrMluYChII4CdYQ/V.cXp0RgdOR4zmMD79Ly');

INSERT INTO pacientes (nome, cpf, telefone, email) VALUES 
    ('Ana Laura', '7858823b278cbb5f8ccbc3af951934a6', '(11) 90000-1111', 'ana@gmail.com'),
    ('Joaquim', '49951eb5628157b23bd410821315c0d8', '(11) 90000-1112', 'joaquim@gmail.com'),
    ('Laura', '371c2411c626c1de88c137c07eec523a', '(11) 90000-1113', 'laura@gmail.com');

INSERT INTO planoTratamento (paciente_id, nome, descricao) VALUES
    ('1', 'Cinesioterapia', 'Exercícios terapêuticos para ganho de força, mobilidade e alongamento'),
    ('2', 'Terapia manual', 'Mobilizações articulares, manipulações e liberação'),
    ('3', 'Eletrofototermoterapia', 'Uso de correntes elétricas, ultrassom e laser de baixa intensidade para controlar a dor e inflamação');

INSERT INTO agendamentos (plano_tratamento_id, servico, data_agendamento) VALUES
    ('1', 'Cinesiotopia', '2026-11-05 09:00:00'),
    ('2', 'Terapia manual', '2026-11-06 10:00:00'),
    ('3', 'Eletrofototermoterapia', '2026-11-07 09:00:00');
