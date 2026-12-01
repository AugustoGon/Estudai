import pool from '../config/database.js';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

function validateEstudante(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.nome !== undefined) {
    if (!data.nome || !data.nome.trim()) {
      errors.push('Nome é obrigatório.');
    } else if (data.nome.trim().length > 150) {
      errors.push('Nome deve ter no máximo 150 caracteres.');
    }
  }

  if (!isUpdate || data.email !== undefined) {
    if (!data.email || !data.email.trim()) {
      errors.push('Email é obrigatório.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.push('Email inválido.');
    } else if (data.email.trim().length > 150) {
      errors.push('Email deve ter no máximo 150 caracteres.');
    }
  }

  if (!isUpdate || data.senha !== undefined) {
    if (!isUpdate && (!data.senha || !data.senha.trim())) {
      errors.push('Senha é obrigatória.');
    } else if (data.senha && data.senha.length < 6) {
      errors.push('Senha deve ter no mínimo 6 caracteres.');
    }
  }

  if (!isUpdate || data.curso !== undefined) {
    if (!data.curso || !data.curso.trim()) {
      errors.push('Curso é obrigatório.');
    } else if (data.curso.trim().length > 100) {
      errors.push('Curso deve ter no máximo 100 caracteres.');
    }
  }

  if (data.semestre !== undefined && data.semestre !== null && data.semestre !== '') {
    const sem = Number(data.semestre);
    if (isNaN(sem) || sem < 1 || sem > 20) {
      errors.push('Semestre deve ser um número entre 1 e 20.');
    }
  }

  return errors;
}

function sanitizeEstudante(estudante) {
  const { senha, ...rest } = estudante;
  return rest;
}

export async function createEstudante(req, res) {
  try {
    const errors = validateEstudante(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const { nome, email, senha, curso, semestre } = req.body;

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

    const hashedPassword = await bcrypt.hash(senha, SALT_ROUNDS);

    const [result] = await pool.query(
      `INSERT INTO estudantes (nome, email, senha, curso, semestre)
       VALUES (?, ?, ?, ?, ?)`,
      [nome.trim(), email.trim().toLowerCase(), hashedPassword, curso.trim(), semestre ? Number(semestre) : null]
    );

    const [novo] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, data_cadastro FROM estudantes WHERE id_estudante = ?',
      [result.insertId]
    );

    return res.status(201).json({
      status: 'ok',
      data: novo[0],
    });
  } catch (error) {
    console.error('Erro ao criar estudante:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function listEstudantes(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, data_cadastro FROM estudantes ORDER BY data_cadastro DESC'
    );

    return res.status(200).json({
      status: 'ok',
      data: rows,
    });
  } catch (error) {
    console.error('Erro ao listar estudantes:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function getEstudante(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, data_cadastro FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Estudante não encontrado.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar estudante:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function updateEstudante(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const errors = validateEstudante(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const [existing] = await pool.query(
      'SELECT id_estudante FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Estudante não encontrado.',
      });
    }

    if (req.body.email) {
      const [emailExists] = await pool.query(
        'SELECT id_estudante FROM estudantes WHERE email = ? AND id_estudante != ?',
        [req.body.email.trim().toLowerCase(), id]
      );
      if (emailExists.length > 0) {
        return res.status(409).json({
          status: 'error',
          message: 'Email já cadastrado por outro estudante.',
        });
      }
    }

    const fields = [];
    const values = [];

    if (req.body.nome !== undefined) {
      fields.push('nome = ?');
      values.push(req.body.nome.trim());
    }
    if (req.body.email !== undefined) {
      fields.push('email = ?');
      values.push(req.body.email.trim().toLowerCase());
    }
    if (req.body.senha !== undefined && req.body.senha.trim()) {
      fields.push('senha = ?');
      values.push(await bcrypt.hash(req.body.senha, SALT_ROUNDS));
    }
    if (req.body.curso !== undefined) {
      fields.push('curso = ?');
      values.push(req.body.curso.trim());
    }
    if (req.body.semestre !== undefined) {
      fields.push('semestre = ?');
      values.push(req.body.semestre ? Number(req.body.semestre) : null);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Nenhum campo para atualizar.',
      });
    }

    values.push(id);

    await pool.query(
      `UPDATE estudantes SET ${fields.join(', ')} WHERE id_estudante = ?`,
      values
    );

    const [updated] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, data_cadastro FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    return res.status(200).json({
      status: 'ok',
      data: updated[0],
    });
  } catch (error) {
    console.error('Erro ao atualizar estudante:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function deleteEstudante(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id_estudante FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Estudante não encontrado.',
      });
    }

    await pool.query('DELETE FROM estudantes WHERE id_estudante = ?', [id]);

    return res.status(200).json({
      status: 'ok',
      message: 'Estudante removido com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao excluir estudante:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}