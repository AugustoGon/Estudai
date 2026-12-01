import pool from './src/config/database.js';

async function runMigration() {
  try {
    await pool.query(`
      ALTER TABLE estudantes 
      ADD COLUMN solicitacao_monitor ENUM('NAO_SOLICITADO', 'PENDENTE', 'APROVADO', 'RECUSADO') 
      NOT NULL DEFAULT 'NAO_SOLICITADO' 
      AFTER perfil
    `);
    console.log('Coluna solicitacao_monitor adicionada com sucesso');
    
    // Verificar
    const [rows] = await pool.query('DESCRIBE estudantes');
    console.table(rows);
  } catch (error) {
    console.error('Erro:', error.message);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

runMigration();