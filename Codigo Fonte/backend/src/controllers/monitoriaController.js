import pool from '../config/database.js';

const STATUS_VALIDOS = ['DISPONIVEL', 'INDISPONIVEL', 'CANCELADA', 'FINALIZADA'];
const MODALIDADES_VALIDAS = ['PRESENCIAL', 'ONLINE', 'HIBRIDA'];

function validateMonitoria(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.titulo !== undefined) {
    if (!data.titulo || !data.titulo.trim()) {
      errors.push('Título é obrigatório.');
    } else if (data.titulo.trim().length > 200) {
      errors.push('Título deve ter no máximo 200 caracteres.');
    }
  }

  if (!isUpdate || data.data_hora !== undefined) {
    if (!data.data_hora) {
      errors.push('Data e hora são obrigatórias.');
    } else {
      const dataHora = new Date(data.data_hora);
      if (isNaN(dataHora.getTime())) {
        errors.push('Data e hora inválidas. Use formato ISO 8601.');
      }
    }
  }

  if (!isUpdate || data.modalidade !== undefined) {
    if (!data.modalidade || !data.modalidade.trim()) {
      errors.push('Modalidade é obrigatória.');
    } else if (!MODALIDADES_VALIDAS.includes(data.modalidade)) {
      errors.push(`Modalidade inválida. Valores permitidos: ${MODALIDADES_VALIDAS.join(', ')}.`);
    }
  }

  if (!isUpdate || data.vagas !== undefined) {
    if (data.vagas === undefined || data.vagas === null || data.vagas === '') {
      errors.push('Vagas é obrigatório.');
    } else {
      const vagas = Number(data.vagas);
      if (isNaN(vagas) || vagas < 1 || vagas > 100) {
        errors.push('Vagas deve ser um número entre 1 e 100.');
      }
    }
  }

  if (!isUpdate || data.id_estudante !== undefined) {
    if (!data.id_estudante) {
      errors.push('Estudante (monitor) é obrigatório.');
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

export async function createMonitoria(req, res) {
  try {
    const errors = validateMonitoria(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const { titulo, descricao, data_hora, modalidade, vagas, status, id_estudante, id_disciplina } = req.body;

    const fkErrors = await verificarFKs(id_estudante, id_disciplina);
    if (fkErrors.length > 0) {
      return res.status(400).json({ status: 'error', errors: fkErrors });
    }

    const [result] = await pool.query(
      `INSERT INTO monitorias (titulo, descricao, data_hora, modalidade, vagas, status, id_estudante, id_disciplina)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [titulo.trim(), descricao?.trim() || null, data_hora, modalidade, vagas, status || 'DISPONIVEL', id_estudante, id_disciplina]
    );

    const [nova] = await pool.query(
      `SELECT m.id_monitoria, m.titulo, m.descricao, m.data_hora, m.modalidade, m.vagas, m.status, m.id_estudante, m.id_disciplina,
              e.nome as estudante_nome, e.email as estudante_email, d.nome as disciplina_nome, d.curso as disciplina_curso
       FROM monitorias m
       JOIN estudantes e ON m.id_estudante = e.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       WHERE m.id_monitoria = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      status: 'ok',
      data: nova[0],
    });
  } catch (error) {
    console.error('Erro ao criar monitoria:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function listMonitorias(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT m.id_monitoria, m.titulo, m.descricao, m.data_hora, m.modalidade, m.vagas, m.status, m.id_estudante, m.id_disciplina,
              e.nome as estudante_nome, e.email as estudante_email, d.nome as disciplina_nome, d.curso as disciplina_curso
       FROM monitorias m
       JOIN estudantes e ON m.id_estudante = e.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       ORDER BY m.data_hora ASC`
    );

    return res.status(200).json({
      status: 'ok',
      data: rows,
    });
  } catch (error) {
    console.error('Erro ao listar monitorias:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function getMonitoria(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [rows] = await pool.query(
      `SELECT m.id_monitoria, m.titulo, m.descricao, m.data_hora, m.modalidade, m.vagas, m.status, m.id_estudante, m.id_disciplina,
              e.nome as estudante_nome, e.email as estudante_email, d.nome as disciplina_nome, d.curso as disciplina_curso
       FROM monitorias m
       JOIN estudantes e ON m.id_estudante = e.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       WHERE m.id_monitoria = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Monitoria não encontrada.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar monitoria:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function updateMonitoria(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const errors = validateMonitoria(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const [existing] = await pool.query(
      'SELECT id_monitoria FROM monitorias WHERE id_monitoria = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Monitoria não encontrada.',
      });
    }

    if (req.body.id_estudante !== undefined || req.body.id_disciplina !== undefined) {
      const id_estudante = req.body.id_estudante !== undefined ? req.body.id_estudante : (await pool.query('SELECT id_estudante FROM monitorias WHERE id_monitoria = ?', [id]))[0][0].id_estudante;
      const id_disciplina = req.body.id_disciplina !== undefined ? req.body.id_disciplina : (await pool.query('SELECT id_disciplina FROM monitorias WHERE id_monitoria = ?', [id]))[0][0].id_disciplina;
      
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
    if (req.body.data_hora !== undefined) {
      fields.push('data_hora = ?');
      values.push(req.body.data_hora);
    }
    if (req.body.modalidade !== undefined) {
      fields.push('modalidade = ?');
      values.push(req.body.modalidade);
    }
    if (req.body.vagas !== undefined) {
      fields.push('vagas = ?');
      values.push(req.body.vagas);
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
      `UPDATE monitorias SET ${fields.join(', ')} WHERE id_monitoria = ?`,
      values
    );

    const [updated] = await pool.query(
      `SELECT m.id_monitoria, m.titulo, m.descricao, m.data_hora, m.modalidade, m.vagas, m.status, m.id_estudante, m.id_disciplina,
              e.nome as estudante_nome, e.email as estudante_email, d.nome as disciplina_nome, d.curso as disciplina_curso
       FROM monitorias m
       JOIN estudantes e ON m.id_estudante = e.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       WHERE m.id_monitoria = ?`,
      [id]
    );

    return res.status(200).json({
      status: 'ok',
      data: updated[0],
    });
  } catch (error) {
    console.error('Erro ao atualizar monitoria:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function deleteMonitoria(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id_monitoria FROM monitorias WHERE id_monitoria = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Monitoria não encontrada.',
      });
    }

    // Verificar se existem agendamentos vinculados
    const [agendamentos] = await pool.query(
      'SELECT id_agendamento FROM agendamentos WHERE id_monitoria = ? LIMIT 1',
      [id]
    );

    if (agendamentos.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Não é possível excluir: existem agendamentos vinculados a esta monitoria.',
      });
    }

    await pool.query('DELETE FROM monitorias WHERE id_monitoria = ?', [id]);

    return res.status(200).json({
      status: 'ok',
      message: 'Monitoria removida com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao excluir monitoria:', error);
    if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.errno === 1451) {
      return res.status(409).json({
        status: 'error',
        message: 'Não é possível excluir: esta monitoria possui agendamentos vinculados.',
      });
    }
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}