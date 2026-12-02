import { Router } from 'express';
import {
  createEstudante,
  listEstudantes,
  getEstudante,
  updateEstudante,
  deleteEstudante,
} from '../controllers/estudanteController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/authorizationMiddleware.js';

const estudanteRoutes = Router();

// Rotas públicas (cadastro já existe em /auth/register)
// Listar estudantes - apenas MONITOR
estudanteRoutes.get('/', authenticateToken, authorizeRoles('MONITOR'), listEstudantes);

// Buscar estudante - MONITOR vê todos, ESTUDANTE vê apenas próprio
estudanteRoutes.get('/:id', authenticateToken, (req, res, next) => {
  // Verificar se é MONITOR ou próprio usuário
  if (req.user.perfil === 'MONITOR') {
    return next();
  }
  // Se for ESTUDANTE, só pode ver próprio perfil
  if (req.user.id === Number(req.params.id)) {
    return next();
  }
  return res.status(403).json({
    status: 'error',
    message: 'Acesso negado: você só pode visualizar seu próprio perfil.',
  });
}, getEstudante);

// Atualizar estudante - MONITOR pode atualizar qualquer, ESTUDANTE apenas próprio
estudanteRoutes.put('/:id', authenticateToken, (req, res, next) => {
  // Não permitir alterar perfil via esta rota
  if (req.body.perfil !== undefined) {
    return res.status(403).json({
      status: 'error',
      message: 'Não é permitido alterar o perfil por esta rota.',
    });
  }
  
  if (req.user.perfil === 'MONITOR') {
    return next();
  }
  if (req.user.id === Number(req.params.id)) {
    return next();
  }
  return res.status(403).json({
    status: 'error',
    message: 'Acesso negado: você só pode atualizar seu próprio perfil.',
  });
}, updateEstudante);

// Excluir estudante - apenas MONITOR
estudanteRoutes.delete('/:id', authenticateToken, authorizeRoles('MONITOR'), deleteEstudante);

export default estudanteRoutes;