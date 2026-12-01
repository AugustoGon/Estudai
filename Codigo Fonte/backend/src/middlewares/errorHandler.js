function errorHandler(error, req, res, next) {
  console.error(error);
  return res.status(500).json({
    status: 'error',
    message: 'Erro interno do servidor.',
  });
}

export default errorHandler;
