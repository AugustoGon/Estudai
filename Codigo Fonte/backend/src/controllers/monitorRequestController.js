import pool from '../config/database.js';

// Listar solicitações de monitor pendentes (apenas MONITOR/ADMIN)
export async function listMonitorRequests(req, res) {
  try {
    // Verificar se é MONITOR (apenas MONITOR pode ver solicitações)
    if (req.user.perfil !== 'MONITOR') {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: apenas monitores podem visualizar solicitações.',
      });
    }

    const [rows] = await pool.query(
      `SELECT id_estudante, nome, email, curso, semestre, solicitacao_monitor, data_cadastro 
       FROM estudantes 
       WHERE solicitacao_monitor IN ('PENDENTE', 'APROVADO', 'RECUSADO')
       ORDER BY data_cadastro DESC`
    );

    return res.status(200).json({
      status: 'ok',
      data: rows,
    });
  } catch (error) {
    console.error('Erro ao listar solicitações de monitor:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

// Aprovar solicitação de monitor
export async function approveMonitorRequest(req, res) {
  try {
    if (req.user.perfil !== 'MONITOR') {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: apenas monitores podem aprovar solicitações.',
      });
    }

    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id_estudante, solicitacao_monitor FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Estudante não encontrado.',
      });
    }

    if (existing[0].solicitacao_monitor !== 'PENDENTE') {
      return res.status(400).json({
        status: 'error',
        message: 'Solicitação não está pendente.',
      });
    }

    await pool.query(
      'UPDATE estudantes SET perfil = ?, solicitacao_monitor = ? WHERE id_estudante = ?',
      ['MONITOR', 'APROVADO', id]
    );

    const [updated] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, perfil, solicitacao_monitor, data_cadastro FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    return res.status(200).json({
      status: 'ok',
      data: updated[0],
      message: 'Solicitação aprovada com sucesso. O usuário agora é MONITOR.',
    });
  } catch (error) {
    console.error('Erro ao aprovar solicitação:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

// Recusar solicitação de monitor
export async function rejectMonitorRequest(req, res) {
  try {
    if (req.user.perfil !== 'MONITOR') {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: apenas monitores podem recusar solicitações.',
      });
    }

    const { id } = req.params;

    if (!Number(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'ID inválido.',
      });
    }

    const [existing] = await pool.query(
      'SELECT id_estudante, solicitacao_monitor FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Estudante não encontrado.',
      });
    }

    if (existing[0].solicitacao_monitor !== 'PENDENTE') {
      return res.status(400).json({
        status: 'error',
        message: 'Solicitação não está pendente.',
      });
    }

    await pool.query(
      'UPDATE estudantes SET solicitacao_monitor = ? WHERE id_estudante = ?',
      ['RECUSADO', id]
    );

    const [updated] = await pool.query(
      'SELECT id_estudante, nome, email, curso, semestre, perfil, solicitacao_monitor, data_cadastro FROM estudantes WHERE id_estudante = ?',
      [id]
    );

    return res.status(200).json({
      status: 'ok',
      data: updated[0],
      message: 'Solicitação recusada.',
    });
  } catch (error) {
    console.error('Erro ao recusar solicitação:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}

// Listar todos os monitores (apenas MONITOR)
export async function listMonitors(req, res) {
  try {
    if (req.user.perfil !== 'MONITOR') {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado.',
      });
    }

    const [rows] = await pool.query(
      `SELECT id_estudante, nome, email, curso, semestre, data_cadastro 
       FROM estudantes 
       WHERE perfil = 'MONITOR'
       ORDER BY nome ASC`
    );

    return res.status(200).json({
      status: 'ok',
      data: rows,
    });
  } catch (error) {
    console.error('Erro ao listar monitores:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno do servidor.',
    });
  }
}