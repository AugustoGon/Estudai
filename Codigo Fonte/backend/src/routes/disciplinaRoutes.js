import { Router } from 'express';
import {
  createDisciplina,
  listDisciplinas,
  getDisciplina,
  updateDisciplina,
  deleteDisciplina,
} from '../controllers/disciplinaController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/authorizationMiddleware.js';

const disciplinaRoutes = Router();

// Listar disciplinas - ambos perfis podem consultar
disciplinaRoutes.get('/', authenticateToken, listDisciplinas);
disciplinaRoutes.get('/:id', authenticateToken, getDisciplina);

// Operações de escrita - apenas MONITOR
disciplinaRoutes.post('/', authenticateToken, authorizeRoles('MONITOR'), createDisciplina);
disciplinaRoutes.put('/:id', authenticateToken, authorizeRoles('MONITOR'), updateDisciplina);
disciplinaRoutes.delete('/:id', authenticateToken, authorizeRoles('MONITOR'), deleteDisciplina);

export default disciplinaRoutes;