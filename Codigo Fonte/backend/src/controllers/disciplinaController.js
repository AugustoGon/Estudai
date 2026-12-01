import pool from '../config/database.js';

function validateDisciplina(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.nome !== undefined) {
    if (!data.nome || !data.nome.trim()) {
      errors.push('Nome é obrigatório.');
    } else if (data.nome.trim().length > 150) {
      errors.push('Nome deve ter no máximo 150 caracteres.');
    }
  }

  if (!isUpdate || data.curso !== undefined) {
    if (!data.curso || !data.curso.trim()) {
      errors.push('Curso é obrigatório.');
    } else if (data.curso.trim().length > 100) {
      errors.push('Curso deve ter no máximo 100 caracteres.');
    }
  }

  if (data.descricao !== undefined && data.descricao && data.descricao.length > 500) {
    errors.push('Descrição deve ter no máximo 500 caracteres.');
  }

  return errors;
}

export async function createDisciplina(req, res) {
  try {
    const errors = validateDisciplina(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const { nome, descricao, curso } = req.body;

    const [result] = await pool.query(
      `INSERT INTO disciplinas (nome, descricao, curso)
       VALUES (?, ?, ?)`,
      [nome.trim(), descricao?.trim() || null, curso.trim()]
    );

    const [nova] = await pool.query(
      'SELECT id_disciplina, nome, descricao, curso FROM disciplinas WHERE id_disciplina = ?',
      [result.insertId]
    );

    return res.status(201).json({
      status: 'ok',
      data: nova[0],
    });
  } catch (error) {
    console.error('Erro ao criar disciplina:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function listDisciplinas(req, res) {
  try {
    const [rows] = await pool.query(
      'SELECT id_disciplina, nome, descricao, curso FROM disciplinas ORDER BY nome ASC'
    );

    return res.status(200).json({
      status: 'ok',
      data: rows,
    });
  } catch (error) {
    console.error('Erro ao listar disciplinas:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function getDisciplina(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id_disciplina, nome, descricao, curso FROM disciplinas WHERE id_disciplina = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Disciplina não encontrada.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar disciplina:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function updateDisciplina(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const errors = validateDisciplina(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const [existing] = await pool.query(
      'SELECT id_disciplina FROM disciplinas WHERE id_disciplina = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Disciplina não encontrada.',
      });
    }

    const fields = [];
    const values = [];

    if (req.body.nome !== undefined) {
      fields.push('nome = ?');
      values.push(req.body.nome.trim());
    }
    if (req.body.descricao !== undefined) {
      fields.push('descricao = ?');
      values.push(req.body.descricao?.trim() || null);
    }
    if (req.body.curso !== undefined) {
      fields.push('curso = ?');
      values.push(req.body.curso.trim());
    }

    if (fields.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Nenhum campo para atualizar.',
      });
    }

    values.push(id);

    await pool.query(
      `UPDATE disciplinas SET ${fields.join(', ')} WHERE id_disciplina = ?`,
      values
    );

    const [updated] = await pool.query(
      'SELECT id_disciplina, nome, descricao, curso FROM disciplinas WHERE id_disciplina = ?',
      [id]
    );

    return res.status(200).json({
      status: 'ok',
      data: updated[0],
    });
  } catch (error) {
    console.error('Erro ao atualizar disciplina:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function deleteDisciplina(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id_disciplina FROM disciplinas WHERE id_disciplina = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Disciplina não encontrada.',
      });
    }

    // Verificar chaves estrangeiras
    const [tarefas] = await pool.query(
      'SELECT id_tarefa FROM tarefas WHERE id_disciplina = ? LIMIT 1',
      [id]
    );

    if (tarefas.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Não é possível excluir: existem tarefas vinculadas a esta disciplina.',
      });
    }

    const [monitorias] = await pool.query(
      'SELECT id_monitoria FROM monitorias WHERE id_disciplina = ? LIMIT 1',
      [id]
    );

    if (monitorias.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Não é possível excluir: existem monitorias vinculadas a esta disciplina.',
      });
    }

    await pool.query('DELETE FROM disciplinas WHERE id_disciplina = ?', [id]);

    return res.status(200).json({
      status: 'ok',
      message: 'Disciplina removida com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao excluir disciplina:', error);
    // Se for erro de FK do banco, retorna mensagem amigável
    if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.errno === 1451) {
      return res.status(409).json({
        status: 'error',
        message: 'Não é possível excluir: esta disciplina possui registros vinculados.',
      });
    }
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}