'use client';

import { useState, useEffect } from 'react';

export default function StockPage({ products: initialProducts }) {
  const [products, setProducts] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [newPrice, setNewPrice] = useState('');

  // 📦 LOAD FROM API (PRISMA)
  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data || initialProducts || []);
    };

    load();
  }, []);

  // 💾 atualizar estado local + API sync opcional
  const saveLocal = (data) => {
    setProducts(data);
  };

  // 🛒 VENDER (SEM localStorage)
  const sellProduct = async (id) => {
    const product = products.find((p) => p.id === id);

    if (!product) return;

    if (product.stock <= 0) {
      alert('Sem stock disponível');
      return;
    }

    const updatedStock = product.stock - 1;

    const res = await fetch(`/api/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stock: updatedStock,
        soldQty: (product.soldQty || 0) + 1
      })
    });

    const updatedProduct = await res.json();

    const updated = products.map((p) =>
      p.id === id ? updatedProduct : p
    );

    saveLocal(updated);
  };

  // 💰 EDITAR PREÇO (PRISMA)
  const updatePrice = async (id) => {
    if (!newPrice || isNaN(newPrice)) return;

    const res = await fetch(`/api/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: Number(newPrice) })
    });

    const updatedProduct = await res.json();

    const updated = products.map((p) =>
      p.id === id ? updatedProduct : p
    );

    saveLocal(updated);

    setEditingId(null);
    setNewPrice('');
  };

  return (
    <main
      style={{
        padding: 20,
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a, #1e293b, #0b1220)',
        color: '#fff',
        fontFamily: 'Arial'
      }}
    >
      <h1>📦 Gestão de Stock Premium</h1>

      <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
        {products.length === 0 ? (
          <p>Sem produtos cadastrados</p>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              style={{
                background: '#1e293b',
                padding: 15,
                borderRadius: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              {/* INFO */}
              <div>
                <strong>{p.name}</strong>

                <p>
                  Preço:{' '}
                  {editingId === p.id ? (
                    <>
                      <input
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        style={{
                          marginLeft: 5,
                          padding: 5,
                          borderRadius: 6,
                          width: 80
                        }}
                      />

                      <button
                        onClick={() => updatePrice(p.id)}
                        style={{
                          marginLeft: 5,
                          padding: '4px 8px',
                          borderRadius: 6,
                          background: '#22c55e',
                          border: 'none',
                          color: '#fff'
                        }}
                      >
                        OK
                      </button>
                    </>
                  ) : (
                    <>
                      {p.price} MZN

                      <button
                        onClick={() => {
                          setEditingId(p.id);
                          setNewPrice(p.price);
                        }}
                        style={{
                          marginLeft: 8,
                          padding: '4px 8px',
                          borderRadius: 6,
                          background: '#f59e0b',
                          border: 'none',
                          color: '#fff'
                        }}
                      >
                        Editar
                      </button>
                    </>
                  )}
                </p>
              </div>

              {/* STOCK + AÇÕES */}
              <div style={{ textAlign: 'right' }}>
                <p>
                  Stock:{' '}
                  <strong
                    style={{
                      color: p.stock > 5 ? '#22c55e' : '#ef4444'
                    }}
                  >
                    {p.stock}
                  </strong>
                </p>

                <p>Vendidos: {p.soldQty || 0}</p>

                <button
                  onClick={() => sellProduct(p.id)}
                  style={{
                    marginTop: 8,
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: '#2563eb',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer'
                  }}
                >
                  Vender
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}