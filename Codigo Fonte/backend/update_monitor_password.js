import pool from './src/config/database.js';
import bcrypt from 'bcrypt';

async function updatePassword() {
  const hashedPassword = await bcrypt.hash('123456', 10);
  const [result] = await pool.query(
    'UPDATE estudantes SET senha = ? WHERE email = ?',
    [hashedPassword, 'monitor@teste.com']
  );
  console.log('Updated:', result.affectedRows);
  await pool.end();
}

updatePassword();