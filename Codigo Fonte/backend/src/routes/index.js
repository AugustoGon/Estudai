import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import estudanteRoutes from './estudanteRoutes.js';
import disciplinaRoutes from './disciplinaRoutes.js';
import tarefaRoutes from './tarefaRoutes.js';
import monitoriaRoutes from './monitoriaRoutes.js';
import agendamentoRoutes from './agendamentoRoutes.js';
import monitorRequestRoutes from './monitorRequestRoutes.js';

const routes = Router();

routes.use(healthRoutes);
routes.use('/auth', authRoutes);
routes.use('/estudantes', estudanteRoutes);
routes.use('/disciplinas', disciplinaRoutes);
routes.use('/tarefas', tarefaRoutes);
routes.use('/monitorias', monitoriaRoutes);
routes.use('/agendamentos', agendamentoRoutes);
routes.use('/monitor', monitorRequestRoutes);

export default routes;
