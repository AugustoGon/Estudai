import pool from '../config/database.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/auth.js';

const SALT_ROUNDS = 10;
const PERFIS_VALIDOS = ['ESTUDANTE', 'MONITOR'];

function validateLogin(data) {
  const errors = [];

  if (!data.email || !data.email.trim()) {
    errors.push('Email é obrigatório.');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push('Email inválido.');
  }

  if (!data.senha) {
    errors.push('Senha é obrigatória.');
  }

  return errors;
}

function validateRegister(data) {
  const errors = [];

  if (!data.nome || !data.nome.trim()) {
    errors.push('Nome é obrigatório.');
  } else if (data.nome.trim().length > 150) {
    errors.push('Nome deve ter no máximo 150 caracteres.');
  }

  if (!data.email || !data.email.trim()) {
    errors.push('Email é obrigatório.');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push('Email inválido.');
  } else if (data.email.trim().length > 150) {
    errors.push('Email deve ter no máximo 150 caracteres.');
  }

  if (!data.senha || !data.senha.trim()) {
    errors.push('Senha é obrigatória.');
  } else if (data.senha.length < 6) {
    errors.push('Senha deve ter no mínimo 6 caracteres.');
  }

  if (!data.curso || !data.curso.trim()) {
    errors.push('Curso é obrigatório.');
  } else if (data.curso.trim().length > 100) {
    errors.push('Curso deve ter no máximo 100 caracteres.');
  }

  if (data.semestre !== undefined && data.semestre !== null && data.semestre !== '') {
    const sem = Number(data.semestre);
    if (isNaN(sem) || sem < 1 || sem > 20) {
      errors.push('Semestre deve ser um número entre 1 e 20.');
    }
  }

  if (data.sou_monitor !== undefined && typeof data.sou_monitor !== 'boolean') {
    errors.push('Campo "sou_monitor" deve ser verdadeiro ou falso.');
  }

  return errors;
}

function sanitizeUser(user) {
  const { senha, ...rest } = user;
  return rest;
}

function sanitizeUserWithPerfil(user) {
  const { senha, ...rest } = user;
  return rest;
}

export async function register(req, res) {
  try {
    const errors = validateRegister(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const { nome, email, senha, curso, semestre, sou_monitor } = req.body;

    const [existing] = await pool.query(
      'SELECT id_estudante FROM estudantes WHERE email = ?',
      [email.trim().toLowerCase()]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Email já cadastrado.',
      });
    }

    // A checkbox "Sou monitor" é apenas uma solicitação.
    // O perfil MONITOR deve ser aprovado por um administrador.
    // Por padrão, todos os usuários são cadastrados como ESTUDANTE.
    const perfil = 'ESTUDANTE';
    const solicitacao_monitor = sou_monitor ? 'PENDENTE' : 'NAO_SOLICITADO';

    const hashedPassword = await bcrypt.hash(senha, SALT_ROUNDS);

    const [result] = await pool.query(
      `INSERT INTO estudantes (nome, email, senha, curso, semestre, perfil, solicitacao_monitor)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nome.trim(), email.trim().toLowerCase(), hashedPassword, curso.trim(), semestre ? Number(semestre) : null, perfil, solicitacao_monitor]
    );

    const [novo] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, perfil, solicitacao_monitor, data_cadastro FROM estudantes WHERE id_estudante = ?',
      [result.insertId]
    );

    const user = novo[0];
    const token = jwt.sign(
      { id: user.id_estudante, email: user.email, perfil: user.perfil },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(201).json({
      status: 'ok',
      data: {
        user: sanitizeUserWithPerfil(user),
        token,
        message: sou_monitor ? 'Cadastro realizado! Sua solicitação de perfil Monitor será analisada.' : 'Cadastro realizado com sucesso!',
      },
    });
  } catch (error) {
    console.error('Erro ao registrar:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function login(req, res) {
  try {
    const errors = validateLogin(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const { email, senha } = req.body;

    const [rows] = await pool.query(
      'SELECT id_estudante, nome, email, senha, curso, semestre, perfil, data_cadastro FROM estudantes WHERE email = ?',
      [email.trim().toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Credenciais inválidas.',
      });
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(senha, user.senha);

    if (!passwordMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Credenciais inválidas.',
      });
    }

    const token = jwt.sign(
      { id: user.id_estudante, email: user.email, perfil: user.perfil },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      status: 'ok',
      data: {
        user: sanitizeUserWithPerfil(user),
        token,
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function me(req, res) {
  try {
    const userId = req.user.id;

    const [rows] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, perfil, data_cadastro FROM estudantes WHERE id_estudante = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Usuário não encontrado.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: sanitizeUserWithPerfil(rows[0]),
    });
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function logout(req, res) {
  // Com JWT stateless, o logout é feito no cliente removendo o token
  // Este endpoint existe para consistência da API
  return res.status(200).json({
    status: 'ok',
    message: 'Logout realizado com sucesso.',
  });
}