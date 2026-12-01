import pool from '../config/database.js';

const STATUS_VALIDOS = ['PENDENTE', 'CONFIRMADO', 'CANCELADO', 'REALIZADO'];

function validateAgendamento(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.id_estudante !== undefined) {
    if (!data.id_estudante) {
      errors.push('Estudante é obrigatório.');
    } else if (!Number(data.id_estudante)) {
      errors.push('ID do estudante inválido.');
    }
  }

  if (!isUpdate || data.id_monitoria !== undefined) {
    if (!data.id_monitoria) {
      errors.push('Monitoria é obrigatória.');
    } else if (!Number(data.id_monitoria)) {
      errors.push('ID da monitoria inválido.');
    }
  }

  if (data.status !== undefined) {
    if (!STATUS_VALIDOS.includes(data.status)) {
      errors.push(`Status inválido. Valores permitidos: ${STATUS_VALIDOS.join(', ')}.`);
    }
  }

  return errors;
}

async function verificarFKs(id_estudante, id_monitoria) {
  const errors = [];

  const [estudante] = await pool.query(
    'SELECT id_estudante FROM estudantes WHERE id_estudante = ?',
    [id_estudante]
  );
  if (estudante.length === 0) {
    errors.push('Estudante não encontrado.');
  }

  const [monitoria] = await pool.query(
    'SELECT id_monitoria, id_estudante as monitor_id, vagas FROM monitorias WHERE id_monitoria = ?',
    [id_monitoria]
  );
  if (monitoria.length === 0) {
    errors.push('Monitoria não encontrada.');
  } else {
    // Verificar se o estudante está tentando agendar a própria monitoria
    if (monitoria[0].monitor_id === Number(id_estudante)) {
      errors.push('Não é possível agendar a própria monitoria.');
    }
  }

  return { errors, monitoria: monitoria[0] };
}

async function contarAgendamentosConfirmados(id_monitoria) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) as total FROM agendamentos 
     WHERE id_monitoria = ? AND status IN ('PENDENTE', 'CONFIRMADO')`,
    [id_monitoria]
  );
  return rows[0].total;
}

export async function createAgendamento(req, res) {
  try {
    const errors = validateAgendamento(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const { id_estudante, id_monitoria } = req.body;

    const { errors: fkErrors, monitoria } = await verificarFKs(id_estudante, id_monitoria);
    if (fkErrors.length > 0) {
      return res.status(400).json({ status: 'error', errors: fkErrors });
    }

    // Verificar vagas disponíveis
    const agendados = await contarAgendamentosConfirmados(id_monitoria);
    if (agendados >= monitoria.vagas) {
      return res.status(409).json({
        status: 'error',
        message: 'Não há vagas disponíveis para esta monitoria.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO agendamentos (id_estudante, id_monitoria, status)
       VALUES (?, ?, ?)`,
      [id_estudante, id_monitoria, 'PENDENTE']
    );

    const [novo] = await pool.query(
      `SELECT a.id_agendamento, a.data_agendamento, a.status, a.id_estudante, a.id_monitoria,
              e.nome as estudante_nome, e.email as estudante_email,
              m.titulo as monitoria_titulo, m.data_hora as monitoria_data_hora, m.modalidade, m.vagas,
              mon.nome as monitor_nome, d.nome as disciplina_nome
       FROM agendamentos a
       JOIN estudantes e ON a.id_estudante = e.id_estudante
       JOIN monitorias m ON a.id_monitoria = m.id_monitoria
       JOIN estudantes mon ON m.id_estudante = mon.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       WHERE a.id_agendamento = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      status: 'ok',
      data: novo[0],
    });
  } catch (error) {
    console.error('Erro ao criar agendamento:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function listAgendamentos(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT a.id_agendamento, a.data_agendamento, a.status, a.id_estudante, a.id_monitoria,
              e.nome as estudante_nome, e.email as estudante_email,
              m.titulo as monitoria_titulo, m.data_hora as monitoria_data_hora, m.modalidade, m.vagas,
              mon.nome as monitor_nome, d.nome as disciplina_nome
       FROM agendamentos a
       JOIN estudantes e ON a.id_estudante = e.id_estudante
       JOIN monitorias m ON a.id_monitoria = m.id_monitoria
       JOIN estudantes mon ON m.id_estudante = mon.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       ORDER BY a.data_agendamento DESC`
    );

    return res.status(200).json({
      status: 'ok',
      data: rows,
    });
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function getAgendamento(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [rows] = await pool.query(
      `SELECT a.id_agendamento, a.data_agendamento, a.status, a.id_estudante, a.id_monitoria,
              e.nome as estudante_nome, e.email as estudante_email,
              m.titulo as monitoria_titulo, m.data_hora as monitoria_data_hora, m.modalidade, m.vagas,
              mon.nome as monitor_nome, d.nome as disciplina_nome
       FROM agendamentos a
       JOIN estudantes e ON a.id_estudante = e.id_estudante
       JOIN monitorias m ON a.id_monitoria = m.id_monitoria
       JOIN estudantes mon ON m.id_estudante = mon.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       WHERE a.id_agendamento = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Agendamento não encontrado.',
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar agendamento:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function updateAgendamento(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const errors = validateAgendamento(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ status: 'error', errors });
    }

    const [existing] = await pool.query(
      'SELECT id_agendamento FROM agendamentos WHERE id_agendamento = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Agendamento não encontrado.',
      });
    }

    // Se estiver alterando estudante ou monitoria, validar FKs e regras
    if (req.body.id_estudante !== undefined || req.body.id_monitoria !== undefined) {
      const current = (await pool.query('SELECT id_estudante, id_monitoria FROM agendamentos WHERE id_agendamento = ?', [id]))[0][0];
      const id_estudante = req.body.id_estudante !== undefined ? req.body.id_estudante : current.id_estudante;
      const id_monitoria = req.body.id_monitoria !== undefined ? req.body.id_monitoria : current.id_monitoria;

      const { errors: fkErrors, monitoria } = await verificarFKs(id_estudante, id_monitoria);
      if (fkErrors.length > 0) {
        return res.status(400).json({ status: 'error', errors: fkErrors });
      }

      // Se mudou a monitoria, verificar vagas (exceto se o status for CANCELADO)
      if (req.body.id_monitoria !== undefined && req.body.id_monitoria !== current.id_monitoria) {
        if (!req.body.status || req.body.status !== 'CANCELADO') {
          const agendados = await contarAgendamentosConfirmados(id_monitoria);
          if (agendados >= monitoria.vagas) {
            return res.status(409).json({
              status: 'error',
              message: 'Não há vagas disponíveis para esta monitoria.',
            });
          }
        }
      }
    }

    const fields = [];
    const values = [];

    if (req.body.status !== undefined) {
      fields.push('status = ?');
      values.push(req.body.status);
    }
    if (req.body.id_estudante !== undefined) {
      fields.push('id_estudante = ?');
      values.push(req.body.id_estudante);
    }
    if (req.body.id_monitoria !== undefined) {
      fields.push('id_monitoria = ?');
      values.push(req.body.id_monitoria);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Nenhum campo para atualizar.',
      });
    }

    values.push(id);

    await pool.query(
      `UPDATE agendamentos SET ${fields.join(', ')} WHERE id_agendamento = ?`,
      values
    );

    const [updated] = await pool.query(
      `SELECT a.id_agendamento, a.data_agendamento, a.status, a.id_estudante, a.id_monitoria,
              e.nome as estudante_nome, e.email as estudante_email,
              m.titulo as monitoria_titulo, m.data_hora as monitoria_data_hora, m.modalidade, m.vagas,
              mon.nome as monitor_nome, d.nome as disciplina_nome
       FROM agendamentos a
       JOIN estudantes e ON a.id_estudante = e.id_estudante
       JOIN monitorias m ON a.id_monitoria = m.id_monitoria
       JOIN estudantes mon ON m.id_estudante = mon.id_estudante
       JOIN disciplinas d ON m.id_disciplina = d.id_disciplina
       WHERE a.id_agendamento = ?`,
      [id]
    );

    return res.status(200).json({
      status: 'ok',
      data: updated[0],
    });
  } catch (error) {
    console.error('Erro ao atualizar agendamento:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

export async function deleteAgendamento(req, res) {
  try {
    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id_agendamento FROM agendamentos WHERE id_agendamento = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Agendamento não encontrado.',
      });
    }

    await pool.query('DELETE FROM agendamentos WHERE id_agendamento = ?', [id]);

    return res.status(200).json({
      status: 'ok',
      message: 'Agendamento removido com sucesso.',
    });
  } catch (error) {
    console.error('Erro ao excluir agendamento:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}