import { JWT_SECRET } from '../config/auth.js';
import jwt from 'jsonwebtoken';

/**
 * Middleware para verificar se o usuário tem um dos perfis permitidos
 * @param {...string} allowedRoles - Perfis permitidos (ex: 'MONITOR', 'ESTUDANTE')
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    // O usuário deve estar autenticado (passou pelo authenticateToken)
    if (!req.user || !req.user.perfil) {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: perfil não identificado.',
      });
    }

    const userRole = req.user.perfil;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: perfil não autorizado para esta operação.',
      });
    }

    next();
  };
}

/**
 * Middleware para verificar se o usuário é o dono do recurso ou é MONITOR
 * @param {string} userIdParam - Nome do parâmetro na URL que contém o ID do usuário (padrão: 'id')
 */
export function requireOwnershipOrMonitor(userIdParam = 'id') {
  return (req, res, next) => {
    if (!req.user || !req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: usuário não identificado.',
      });
    }

    const requestedUserId = Number(req.params[userIdParam]);
    const currentUserId = req.user.id;
    const userRole = req.user.perfil;

    // MONITOR pode acessar tudo
    if (req.user.perfil === 'MONITOR') {
      return next();
    }

    // ESTUDANTE só pode acessar seus próprios recursos
    if (requestedUserId !== currentUserId) {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: você só pode acessar seus próprios dados.',
      });
    }

    next();
  };
}

/**
 * Middleware para verificar se o usuário é o dono do agendamento ou é MONITOR
 */
export function requireAgendamentoOwnershipOrMonitor() {
  return async (req, res, next) => {
    if (!req.user || !req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Acesso negado: usuário não identificado.',
      });
    }

    const agendamentoId = Number(req.params.id);
    const currentUserId = req.user.id;
    const userRole = req.user.perfil;

    // MONITOR pode acessar tudo
    if (userRole === 'MONITOR') {
      return next();
    }

    // Verificar se o agendamento pertence ao usuário
    try {
      const pool = (await import('../config/database.js')).default;
      const [rows] = await pool.query(
        'SELECT id_estudante FROM agendamentos WHERE id_agendamento = ?',
        [agendamentoId]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          status: 'error',
          message: 'Agendamento não encontrado.',
        });
      }

      const agendamentoOwnerId = rows[0].id_estudante;

      if (agendamentoOwnerId !== currentUserId) {
        return res.status(403).json({
          status: 'error',
          message: 'Acesso negado: você só pode acessar seus próprios agendamentos.',
        });
      }

      next();
    } catch (error) {
      console.error('Erro ao verificar ownership do agendamento:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Erro interno do servidor.',
      });
    }
  };
}

/**
 * Middleware para verificar se o usuário pode acessar agendamentos
 * - MONITOR: vê todos
 * - ESTUDANTE: vê apenas os próprios
 */
export function filterAgendamentosByRole() {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Usuário não autenticado.',
      });
    }

    // Adiciona filtro de role para uso nos controllers
    req.userRole = req.user.perfil;
    next();
  };
}