import pool from '../config/database.js';

const STATUS_VALIDOS = ['PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA'];
const TIPOS_VALIDOS = ['TRABALHO', 'PROVA', 'LISTA_EXERCICIOS', 'PROJETO', 'LEITURA', 'OUTRO'];

function validateTarefa(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.titulo !== undefined) {
    if (!data.titulo || !data.titulo.trim()) {
      errors.push('Título é obrigatório.');
    } else if (data.titulo.trim().length > 200) {
      errors.push('Título deve ter no máximo 200 caracteres.');
    }
  }

  if (!isUpdate || data.tipo !== undefined) {
    if (!data.tipo || !data.tipo.trim()) {
      errors.push('Tipo é obrigatório.');
    } else if (!TIPOS_VALIDOS.includes(data.tipo)) {
      errors.push(`Tipo inválido. Valores permitidos: ${TIPOS_VALIDOS.join(', ')}.`);
    }
  }

  if (!isUpdate || data.prazo !== undefined) {
    if (!data.prazo) {
      errors.push('Prazo é obrigatório.');
    } else {
      const prazoDate = new Date(data.prazo);
      if (isNaN(prazoDate.getTime())) {
        errors.push('Prazo inválido. Use formato ISO 8601 (YYYY-MM-DD ou YYYY-MM-DDTHH:mm:ss).');
      }
    }
  }

  if (!isUpdate || data.id_estudante !== undefined) {
    if (!data.id_estudante) {
      errors.push('Estudante é obrigatório.');
    } else if (!Number(data.id_estudante)) {
      errors.push('ID do estudante inválido.');
    }
  }

  if (!isUpdate || data.id_disciplina !== undefined) {
    if (!data.id_disciplina) {
      errors.push('Disciplina é obrigatória.');
    } else if (!Number(data.id_disciplina)) {
      errors.push('ID da disciplina inválido.');
    }
  }

  if (data.status !== undefined) {
    if (!STATUS_VALIDOS.includes(data.status)) {
      errors.push(`Status inválido. Valores permitidos: ${STATUS_VALIDOS.join(', ')}.`);
    }
  }

  if (data.descricao !== undefined && data.descricao && data.descricao.length > 1000) {
    errors.push('Descrição deve ter no máximo 1000 caracteres.');
  }

  return errors;
}

async function verificarFKs(id_estudante, id_disciplina) {
  const errors = [];

  const [estudante] = await pool.query(
    'SELECT id_estudante FROM estudantes WHERE id_estudante = ?',
    [id_estudante]
  );
  if (estudante.length === 0) {
    errors.push('Estudante não encontrado.');
  }

  const [disciplina] = await pool.query(
    'SELECT id_disciplina FROM disciplinas WHERE id_disciplina = ?',
    [id_disciplina]
  );
  if (disciplina.length === 0) {
    errors.push('Disciplina não encontrada.');
  }

  return errors;
}

export async function createTarefa(req, res) {
  try {
    const errors = validateTarefa(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const { titulo, descricao, tipo, prazo, status, id_estudante, id_disciplina } = req.body;

    const fkErrors = await verificarFKs(id_estudante, id_disciplina);
    if (fkErrors.length > 0) {
      return res.status(400).json({ status: 'error', errors: fkErrors });
    }

    const [result] = await pool.query(
      `INSERT INTO tarefas (titulo, descricao, tipo, prazo, status, id_estudante, id_disciplina)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [titulo.trim(), descricao?.trim() || null, tipo, prazo, status || 'PENDENTE', id_estudante, id_disciplina]
    );

    const [nova] = await pool.query(
      `SELECT t.id_tarefa, t.titulo, t.descricao, t.tipo, t.prazo, t.status, t.id_estudante, t.id_disciplina,
              e.nome as estudante_nome, d.nome as disciplina_nome
       FROM tarefas t
       JOIN estudantes e ON t.id_estudante = e.id_estudante
       JOIN disciplinas d ON t.id_disciplina = d.id_disciplina
       WHERE t.id_tarefa = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      status: 'ok',
      data: nova[0],
    });
  } catch (error) {
    console.error('Erro ao criar tarefa:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function listTarefas(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT t.id_tarefa, t.titulo, t.descricao, t.tipo, t.prazo, t.status, t.id_estudante, t.id_disciplina,
              e.nome as estudante_nome, d.nome as disciplina_nome, d.curso as disciplina_curso
       FROM tarefas t
       JOIN estudantes e ON t.id_estudante = e.id_estudante
       JOIN disciplinas d ON t.id_disciplina = d.id_disciplina
       ORDER BY t.prazo ASC`
    );

    return res.status(200).json({
      status: 'ok',
      data: rows,
    });
  } catch (error) {
    console.error('Erro ao listar tarefas:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function getTarefa(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [rows] = await pool.query(
      `SELECT t.id_tarefa, t.titulo, t.descricao, t.tipo, t.prazo, t.status, t.id_estudante, t.id_disciplina,
              e.nome as estudante_nome, d.nome as disciplina_nome, d.curso as disciplina_curso
       FROM tarefas t
       JOIN estudantes e ON t.id_estudante = e.id_estudante
       JOIN disciplinas d ON t.id_disciplina = d.id_disciplina
       WHERE t.id_tarefa = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Tarefa não encontrada.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar tarefa:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function updateTarefa(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const errors = validateTarefa(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const [existing] = await pool.query(
      'SELECT id_tarefa FROM tarefas WHERE id_tarefa = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Tarefa não encontrada.',
      });
    }

    if (req.body.id_estudante !== undefined || req.body.id_disciplina !== undefined) {
      const id_estudante = req.body.id_estudante !== undefined ? req.body.id_estudante : (await pool.query('SELECT id_estudante FROM tarefas WHERE id_tarefa = ?', [id]))[0][0].id_estudante;
      const id_disciplina = req.body.id_disciplina !== undefined ? req.body.id_disciplina : (await pool.query('SELECT id_disciplina FROM tarefas WHERE id_tarefa = ?', [id]))[0][0].id_disciplina;
      
      const fkErrors = await verificarFKs(id_estudante, id_disciplina);
      if (fkErrors.length > 0) {
        return res.status(400).json({ status: 'error', errors: fkErrors });
      }
    }

    const fields = [];
    const values = [];

    if (req.body.titulo !== undefined) {
      fields.push('titulo = ?');
      values.push(req.body.titulo.trim());
    }
    if (req.body.descricao !== undefined) {
      fields.push('descricao = ?');
      values.push(req.body.descricao?.trim() || null);
    }
    if (req.body.tipo !== undefined) {
      fields.push('tipo = ?');
      values.push(req.body.tipo);
    }
    if (req.body.prazo !== undefined) {
      fields.push('prazo = ?');
      values.push(req.body.prazo);
    }
    if (req.body.status !== undefined) {
      fields.push('status = ?');
      values.push(req.body.status);
    }
    if (req.body.id_estudante !== undefined) {
      fields.push('id_estudante = ?');
      values.push(req.body.id_estudante);
    }
    if (req.body.id_disciplina !== undefined) {
      fields.push('id_disciplina = ?');
      values.push(req.body.id_disciplina);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Nenhum campo para atualizar.',
      });
    }

    values.push(id);

    await pool.query(
      `UPDATE tarefas SET ${fields.join(', ')} WHERE id_tarefa = ?`,
      values
    );

    const [updated] = await pool.query(
      `SELECT t.id_tarefa, t.titulo, t.descricao, t.tipo, t.prazo, t.status, t.id_estudante, t.id_disciplina,
              e.nome as estudante_nome, d.nome as disciplina_nome, d.curso as disciplina_curso
       FROM tarefas t
       JOIN estudantes e ON t.id_estudante = e.id_estudante
       JOIN disciplinas d ON t.id_disciplina = d.id_disciplina
       WHERE t.id_tarefa = ?`,
      [id]
    );

    return res.status(200).json({
      status: 'ok',
      data: updated[0],
    });
  } catch (error) {
    console.error('Erro ao atualizar tarefa:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function deleteTarefa(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id_tarefa FROM tarefas WHERE id_tarefa = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Tarefa não encontrada.',
      });
    }

    await pool.query('DELETE FROM tarefas WHERE id_tarefa = ?', [id]);

    return res.status(200).json({
      status: 'ok',
      message: 'Tarefa removida com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao excluir tarefa:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}