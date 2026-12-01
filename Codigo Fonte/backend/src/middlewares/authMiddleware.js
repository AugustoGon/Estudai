import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/auth.js';
import pool from '../config/database.js';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Token de acesso não fornecido.',
    });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        status: 'error',
        message: 'Token inválido ou expirado.',
      });
    }
    // O perfil é lido do banco: o JWT pode estar desatualizado após a aprovação de monitor.
    pool
      .query('SELECT perfil FROM estudantes WHERE id_estudante = ?', [decoded.id])
      .then(([rows]) => {
        if (rows.length === 0) {
          return res.status(401).json({
            status: 'error',
            message: 'Usuário não encontrado.',
          });
        }
        req.user = { ...decoded, perfil: rows[0].perfil };
        next();
      })
      .catch(() => {
        res.status(500).json({
          status: 'error',
          message: 'Erro interno do servidor.',
        });
      });
  });
}

export function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (!err) {
      req.user = decoded;
    }
    next();
  });
}