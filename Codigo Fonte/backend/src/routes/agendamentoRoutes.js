import { Router } from 'express';
import {
  createAgendamento,
  listAgendamentos,
  getAgendamento,
  updateAgendamento,
  deleteAgendamento,
} from '../controllers/agendamentoController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles, requireAgendamentoOwnershipOrMonitor } from '../middlewares/authorizationMiddleware.js';

const agendamentoRoutes = Router();

// Listar agendamentos - MONITOR vê todos, ESTUDANTE vê apenas os próprios
agendamentoRoutes.get('/', authenticateToken, (req, res, next) => {
  if (req.user.perfil === 'ESTUDANTE') {
    req.query.id_estudante = req.user.id;
  }
  next();
}, listAgendamentos);

agendamentoRoutes.get('/:id', authenticateToken, requireAgendamentoOwnershipOrMonitor(), getAgendamento);

// Criar agendamento - ambos podem criar (ESTUDANTE só para si mesmo)
agendamentoRoutes.post('/', authenticateToken, (req, res, next) => {
  // ESTUDANTE só pode agendar para si mesmo
  if (req.user.perfil === 'ESTUDANTE') {
    req.body.id_estudante = req.user.id;
  }
  next();
}, createAgendamento);

// Atualizar agendamento - MONITOR pode atualizar qualquer, ESTUDANTE apenas próprio (status)
agendamentoRoutes.put('/:id', authenticateToken, requireAgendamentoOwnershipOrMonitor(), (req, res, next) => {
  // ESTUDANTE só pode alterar status do próprio agendamento
  if (req.user.perfil === 'ESTUDANTE') {
    const allowedFields = ['status'];
    const requestFields = Object.keys(req.body);
    const hasInvalidFields = requestFields.some(field => !allowedFields.includes(field));
    
    if (hasInvalidFields) {
      return res.status(403).json({
        status: 'error',
        message: 'Estudante só pode alterar o status do próprio agendamento.',
      });
    }
  }
  next();
}, updateAgendamento);

// Excluir agendamento - MONITOR pode excluir qualquer, ESTUDANTE apenas próprio
agendamentoRoutes.delete('/:id', authenticateToken, requireAgendamentoOwnershipOrMonitor(), deleteAgendamento);

export default agendamentoRoutes;