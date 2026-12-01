import { Router } from 'express';
import {
  createMonitoria,
  listMonitorias,
  getMonitoria,
  updateMonitoria,
  deleteMonitoria,
} from '../controllers/monitoriaController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/authorizationMiddleware.js';

const monitoriaRoutes = Router();

// Listar monitorias - ambos perfis podem consultar
monitoriaRoutes.get('/', authenticateToken, listMonitorias);
monitoriaRoutes.get('/:id', authenticateToken, getMonitoria);

// Operações de escrita - apenas MONITOR
monitoriaRoutes.post('/', authenticateToken, authorizeRoles('MONITOR'), createMonitoria);
monitoriaRoutes.put('/:id', authenticateToken, authorizeRoles('MONITOR'), updateMonitoria);
monitoriaRoutes.delete('/:id', authenticateToken, authorizeRoles('MONITOR'), deleteMonitoria);

export default monitoriaRoutes;