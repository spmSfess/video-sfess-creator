import { supabase } from '../lib/supabase.js';

// Única capa que habla con la base de datos
export async function listarPedidos() {
  const { data, error } = await supabase.from('pedidos').select('*').order('creado', { ascending: false });
  if (error) throw error;
  return data;
}

export async function crearPedido(pedido) {
  const { data, error } = await supabase.from('pedidos').insert(pedido).select().single();
  if (error) throw error;
  return data;
}
