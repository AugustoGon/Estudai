import { Router } from 'express';
import { checkHealth } from '../controllers/healthController.js';

const healthRoutes = Router();

healthRoutes.get('/health', checkHealth);

export default healthRoutes;
