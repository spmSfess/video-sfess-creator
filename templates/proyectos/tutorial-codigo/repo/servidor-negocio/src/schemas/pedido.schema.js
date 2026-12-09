import { z } from 'zod';

// La forma de un pedido: si no cumple, se rechaza antes de tocar la base de datos
export const pedidoSchema = z.object({
  cliente: z.string().min(2),
  producto: z.string().min(1),
  cantidad: z.number().int().positive(),
  telefono: z.string().optional(),
});
