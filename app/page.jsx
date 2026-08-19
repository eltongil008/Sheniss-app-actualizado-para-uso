'use client';

import { useEffect, useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

export default function Home() {
  const [logged, setLogged] = useState(false);
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');

  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);

  // 🔁 CHECK AUTOMÁTICO DE LOGIN
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/me', {
          method: 'GET'
        });

        setLogged(res.ok);
      } catch {
        setLogged(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // 📦 CARREGAR PRODUTOS DA BASE DE DADOS
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch('/api/products');

        if (!res.ok) return;

        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error('Erro ao carregar produtos:', err);
      }
    };

    if (logged) {
      loadProducts();
    }
  }, [logged]);

  // 🔐 LOGIN
  const login = async () => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: user,
        password: pass
      })
    });

    if (res.ok) {
      setLogged(true);
    } else {
      alert('Credenciais inválidas');
    }
  };

  // 🚪 LOGOUT (CORRIGIDO)
  const logout = async () => {
    await fetch('/api/logout', { method: 'POST' });

    // ❌ REMOVIDO: router.push('/login') (causava 404)
    // ✔ CORRETO no teu sistema:
    setLogged(false);
    setProducts([]);
    setSales([]);
  };

  if (loading) return <p style={{ color: '#fff' }}>Carregando...</p>;

  if (!logged) {
    return (
      <Login
        user={user}
        pass={pass}
        setUser={setUser}
        setPass={setPass}
        login={login}
      />
    );
  }

  return (
    <Dashboard
      products={products}
      setProducts={setProducts}
      sales={sales}
      setSales={setSales}
      logout={logout}
    />
  );
}