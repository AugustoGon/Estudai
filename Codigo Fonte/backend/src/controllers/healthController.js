import pool from '../config/database.js';

export async function checkHealth(req, res) {
  try {
    await pool.query('SELECT 1');

    return res.status(200).json({
      status: 'ok',
      server: 'online',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error(`Falha na conexão com o MySQL: ${error.message}`);

    return res.status(503).json({
      status: 'error',
      server: 'online',
      database: 'disconnected',
      message: 'Não foi possível conectar ao banco de dados.',
      timestamp: new Date().toISOString(),
    });
  }
}
