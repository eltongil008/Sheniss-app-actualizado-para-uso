'use client';

import { styles } from '../styles/styles';

export default function Login({ user, pass, setUser, setPass, login }) {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #0f172a, #1e293b, #0b1220)',
        fontFamily: 'Arial',
        position: 'relative'
      }}
    >
      {/* BOTÃO ALTERAR PASSWORD */}
      <button
        style={{
          position: 'absolute',
          top: 15,
          right: 15,
          padding: '10px 14px',
          border: 'none',
          borderRadius: 10,
          cursor: 'pointer',
          background: 'rgba(255,255,255,0.08)',
          color: '#fff',
          fontSize: 12,
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
        onClick={async () => {
          try {
            console.log("🔥 BOTÃO CLICADO");

            const username = prompt('Digite o utilizador:');
            const oldPassword = prompt('Digite a password atual:');
            const newPassword = prompt('Digite a nova password:');

            if (!username || !oldPassword || !newPassword) {
              alert("Dados incompletos");
              return;
            }

            const res = await fetch('/api/change-password', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                username,
                oldPassword,
                newPassword
              })
            });

            console.log("STATUS:", res.status);

            let data;
            try {
              data = await res.json();
            } catch (e) {
              console.log("Erro ao ler JSON");
            }

            console.log("RESPOSTA:", data);

            if (res.ok) {
              alert('✔ Password atualizada com sucesso!');
            } else {
              alert(data?.error || `Erro HTTP: ${res.status}`);
            }

          } catch (err) {
            console.error("ERRO FETCH:", err);
            alert("Erro na ligação à API");
          }
        }}
      >
        Alterar Password
      </button>

      {/* LOGIN CARD */}
      <div
        style={{
          width: 360,
          padding: 30,
          borderRadius: 20,
          background: 'linear-gradient(180deg, #ffffff, #f8fafc)',
          boxShadow: '0 25px 80px rgba(0,0,0,0.5)',
          textAlign: 'center'
        }}
      >
        <h1 style={{ marginBottom: 10, fontSize: 22, fontWeight: 'bold', color: '#111' }}>
          🏪 Sheniss POS
        </h1>

        <p style={{ color: '#666', marginBottom: 20, fontSize: 13 }}>
          Sistema de Gestão de Vendas
        </p>

        <input
          style={{
            width: '100%',
            padding: 12,
            marginBottom: 10,
            borderRadius: 10,
            border: '1px solid #ddd'
          }}
          placeholder="Utilizador"
          value={user}
          onChange={(e) => setUser(e.target.value)}
        />

        <input
          style={{
            width: '100%',
            padding: 12,
            marginBottom: 15,
            borderRadius: 10,
            border: '1px solid #ddd'
          }}
          type="password"
          placeholder="Senha"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
        />

        <button
          style={{
            width: '100%',
            padding: 12,
            border: 'none',
            borderRadius: 10,
            cursor: 'pointer',
            fontWeight: 'bold',
            color: '#fff',
            background: 'linear-gradient(90deg, #16a34a, #22c55e)'
          }}
          onClick={login}
        >
          Entrar
        </button>

        <p style={{ marginTop: 15, fontSize: 12, color: '#777' }}>
          Demo: admin / 1234
        </p>
      </div>
    </main>
  );
}