import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import pedidosRoutes from './routes/pedidos.routes.js';
import { manejarErrores } from './middlewares/errores.js';

const app = express();

app.use(express.json());                                    // lee el cuerpo en JSON
app.use(helmet());                                          // encabezados de seguridad
app.use(cors({ origin: process.env.FRONTEND_URL }));        // solo tu frontend
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 })); // 100 peticiones / 15 min

app.get('/api/salud', (req, res) => res.json({ ok: true }));
app.use('/api/pedidos', pedidosRoutes);

app.use(manejarErrores);                                    // siempre al final
export default app;
