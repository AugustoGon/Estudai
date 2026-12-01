import { Router } from 'express';
import {
  listMonitorRequests,
  approveMonitorRequest,
  rejectMonitorRequest,
  listMonitors,
} from '../controllers/monitorRequestController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/authorizationMiddleware.js';

const monitorRequestRoutes = Router();

// Todas as rotas requerem autenticação
monitorRequestRoutes.use(authenticateToken);

// Apenas MONITOR pode acessar estas rotas
monitorRequestRoutes.use(authorizeRoles('MONITOR'));

// Listar solicitações de monitor pendentes
monitorRequestRoutes.get('/solicitacoes', listMonitorRequests);

// Aprovar solicitação de monitor
monitorRequestRoutes.put('/solicitacoes/:id/aprovar', approveMonitorRequest);

// Recusar solicitação de monitor
monitorRequestRoutes.put('/solicitacoes/:id/recusar', rejectMonitorRequest);

// Listar todos os monitores
monitorRequestRoutes.get('/monitores', listMonitors);

export default monitorRequestRoutes;