// Middleware de errores: cuatro parámetros, va al final de app.js
export const manejarErrores = (err, req, res, next) => {
  console.error(err);                                  // se registra completo en el servidor
  res.status(err.status || 500).json({ error: 'Algo salió mal' }); // al cliente, solo lo necesario
};
