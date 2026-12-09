import { Router } from 'express';
import { validar } from '../middlewares/validar.js';
import { pedidoSchema } from '../schemas/pedido.schema.js';
import * as pedidos from '../controllers/pedidos.controller.js';

const router = Router();

router.get('/', pedidos.listar);                              // GET  /api/pedidos
router.post('/', validar(pedidoSchema), pedidos.crear);       // POST /api/pedidos

export default router;
