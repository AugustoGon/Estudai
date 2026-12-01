import pool from './src/config/database.js';

async function runMigration() {
  try {
    await pool.query(`
      ALTER TABLE estudantes 
      ADD COLUMN perfil ENUM('ESTUDANTE', 'MONITOR') NOT NULL DEFAULT 'ESTUDANTE' AFTER semestre
    `);
    console.log('Coluna perfil adicionada com sucesso');
    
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