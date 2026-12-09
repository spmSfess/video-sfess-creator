// app/pedidos/page.tsx  ->  la ruta /pedidos (App Router)
type Pedido = { id: number; cliente: string; producto: string; cantidad: number };

export default async function Pedidos() {
  const res = await fetch('http://localhost:3000/api/pedidos', { cache: 'no-store' });
  const pedidos: Pedido[] = await res.json();

  return (
    <main>
      <h1>Pedidos</h1>
      {pedidos.map((p) => (
        <div key={p.id}>{p.cliente} · {p.producto} × {p.cantidad}</div>
      ))}
    </main>
  );
}
