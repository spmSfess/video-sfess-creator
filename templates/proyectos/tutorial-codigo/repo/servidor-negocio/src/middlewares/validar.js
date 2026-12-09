// Revisa el cuerpo con un esquema antes de llegar al controlador
export const validar = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) {
    return res.status(400).json({ error: 'Datos inválidos', detalles: r.error.issues });
  }
  req.body = r.data;
  next();
};
