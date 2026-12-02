
-- ==========================================
-- BANCO DE DADOS: ESTUDAI
-- Sistema de organização acadêmica
-- ==========================================

CREATE DATABASE IF NOT EXISTS estudai
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE estudai;

-- 1. ESTUDANTES
CREATE TABLE estudantes (
    id_estudante INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    curso VARCHAR(100) NOT NULL,
    semestre INT,
    perfil ENUM('ESTUDANTE', 'MONITOR') NOT NULL DEFAULT 'ESTUDANTE',
    solicitacao_monitor ENUM('NAO_SOLICITADO', 'PENDENTE', 'APROVADO', 'RECUSADO')
        NOT NULL DEFAULT 'NAO_SOLICITADO',
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. DISCIPLINAS
CREATE TABLE disciplinas (
    id_disciplina INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    curso VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 3. TAREFAS
CREATE TABLE tarefas (
    id_tarefa INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(120) NOT NULL,
    descricao TEXT,
    tipo VARCHAR(30) NOT NULL,
    prazo DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDENTE',
    id_estudante INT NOT NULL,
    id_disciplina INT NOT NULL,

    CONSTRAINT fk_tarefa_estudante
        FOREIGN KEY (id_estudante)
        REFERENCES estudantes(id_estudante)
        ON DELETE CASCADE,

    CONSTRAINT fk_tarefa_disciplina
        FOREIGN KEY (id_disciplina)
        REFERENCES disciplinas(id_disciplina)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. MONITORIAS
CREATE TABLE monitorias (
    id_monitoria INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(120) NOT NULL,
    descricao TEXT,
    data_hora DATETIME NOT NULL,
    modalidade VARCHAR(20) NOT NULL,
    vagas INT NOT NULL,
    status VARCHAR(20) DEFAULT 'DISPONIVEL',
    id_estudante INT NOT NULL,
    id_disciplina INT NOT NULL,

    CONSTRAINT fk_monitoria_estudante
        FOREIGN KEY (id_estudante)
        REFERENCES estudantes(id_estudante)
        ON DELETE CASCADE,

    CONSTRAINT fk_monitoria_disciplina
        FOREIGN KEY (id_disciplina)
        REFERENCES disciplinas(id_disciplina)
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. AGENDAMENTOS
CREATE TABLE agendamentos (
    id_agendamento INT AUTO_INCREMENT PRIMARY KEY,
    data_agendamento DATETIME DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'PENDENTE',
    id_estudante INT NOT NULL,
    id_monitoria INT NOT NULL,

    CONSTRAINT fk_agendamento_estudante
        FOREIGN KEY (id_estudante)
        REFERENCES estudantes(id_estudante)
        ON DELETE CASCADE,

    CONSTRAINT fk_agendamento_monitoria
        FOREIGN KEY (id_monitoria)
        REFERENCES monitorias(id_monitoria)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- Contas de demonstração para desenvolvimento local
INSERT IGNORE INTO estudantes
    (nome, email, senha, curso, semestre, perfil, solicitacao_monitor)
VALUES
    (
        'Estudante de Teste',
        'estudante.teste@estudai.test',
        '$2b$10$ZS/iMWErF2jVKNu6v2LwwuSwVbvQ4kKZcRd2XOa6S32PMqrLGpdc6',
        'Curso de Teste',
        1,
        'ESTUDANTE',
        'NAO_SOLICITADO'
    ),
    (
        'Monitor de Teste',
        'monitor.teste@estudai.test',
        '$2b$10$UgXAy6bUY9U7Y9pZZc4BbeM.TE5FnH9ynYI/QOq.uZGd9lksnatq6',
        'Curso de Teste',
        1,
        'MONITOR',
        'APROVADO'
    );
