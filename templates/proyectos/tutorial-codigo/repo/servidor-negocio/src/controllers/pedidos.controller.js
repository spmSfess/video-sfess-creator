import * as servicio from '../services/pedidos.service.js';

export const listar = async (req, res) => {
  const pedidos = await servicio.listarPedidos();
  res.json(pedidos);                                   // 200
};

export const crear = async (req, res) => {
  const pedido = await servicio.crearPedido(req.body);
  res.status(201).json(pedido);                        // 201: creado
};
