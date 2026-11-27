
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
    FOREIGN KEY (sessao_id) REFERENCES sessoes(id)
);

INSERT INTO usuarios (nome, email, senha) VALUES
  ('Administrador', 'admin@tatoo.com', '$2b$10$bii/a35KDKodOOozZnxIyehY6KDwCG.Km7q3v2xVGDo1GU4iyOa2m'),
  ('Aline', 'aline@tatoo.com', '$2b$10$bii/a35KDKodOOozZnxIyehY6KDwCG.Km7q3v2xVGDo1GU4iyOa2m'),
  ('Emanuely', 'emanuely@tatoo.com', '$2b$10$bii/a35KDKodOOozZnxIyehY6KDwCG.Km7q3v2xVGDo1GU4iyOa2m');

INSERT INTO clientes (nome, cpf, telefone, email) VALUES
  ('Ana', 'ccc110ef6694c7467f29c76cc1feb454', '(11) 90000-1111', 'ana@email.com'),
  ('Eduardo', '39b1a26ea388c4015611893c5f3a14f8', '(11) 90000-2222', 'eduardo@email.com'),
  ('José', '639dcf21f0ded43989522f23f669300f', '(11) 90000-3333', 'jose@email.com');

INSERT INTO sessoes (cliente_id, tipo, regiao, referencia) VALUES
  (1, 'Personalizada', 'Perna', 'Sim'),
  (2, 'Personalizada', 'Costas', 'Não'),
  (3, 'Padrão', 'Panturrilha', 'Sim');

INSERT INTO agendamentos (cliente_id, data_agendamento, servico) VALUES
  (2, '2026-11-05 09:00:00', 'Sessão de criação de tatuagem personalizada'),
  (1, '2026-10-20 14:30:00', 'Sessão de tatuagem'),
  (3, '2026-10-28 08:00:00', 'Criação e sessão de tatuagem');

