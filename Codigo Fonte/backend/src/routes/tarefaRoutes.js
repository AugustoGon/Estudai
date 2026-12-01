import { Router } from 'express';
import {
  createTarefa,
  listTarefas,
  getTarefa,
  updateTarefa,
  deleteTarefa,
} from '../controllers/tarefaController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/authorizationMiddleware.js';

const tarefaRoutes = Router();

// Listar tarefas - MONITOR vê todas, ESTUDANTE vê apenas as suas
tarefaRoutes.get('/', authenticateToken, (req, res, next) => {
  // Adicionar filtro de usuário para ESTUDANTE
  if (req.user.perfil === 'ESTUDANTE') {
    req.query.id_estudante = req.user.id;
  }
  next();
}, listTarefas);

tarefaRoutes.get('/:id', authenticateToken, (req, res, next) => {
  // Verificar permissão para ver tarefa específica
  next();
}, getTarefa);

// Operações de escrita - apenas MONITOR
tarefaRoutes.post('/', authenticateToken, authorizeRoles('MONITOR'), createTarefa);
tarefaRoutes.put('/:id', authenticateToken, authorizeRoles('MONITOR'), updateTarefa);
tarefaRoutes.delete('/:id', authenticateToken, authorizeRoles('MONITOR'), deleteTarefa);

export default tarefaRoutes;