import { useState, type FormEvent } from 'react';
import { iniciarSesion, type SesionUsuario } from '../services/publicApi';

interface LoginViewProps {
  onLoginExitoso: (sesion: SesionUsuario) => void;
  onVolverPublico: () => void;
}

export function LoginView({ onLoginExitoso, onVolverPublico }: LoginViewProps) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const sesion = await iniciarSesion(correo, password);
      onLoginExitoso(sesion);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <section
      style={{
        maxWidth: 440,
        margin: '36px auto',
        padding: 24,
        borderRadius: 12,
        border: '1px solid #cbd5e1',
        background: '#ffffff',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Iniciar sesión</h2>
          <p style={{ margin: '4px 0 0', color: '#475569', fontSize: '0.9rem' }}>
            Ingresa tus credenciales para acceder a tu panel
          </p>
        </div>

        <button
          type="button"
          onClick={onVolverPublico}
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            cursor: 'pointer',
            fontSize: '0.85rem',
          }}
        >
          Portal Público
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 8,
            marginBottom: 14,
            background: '#fee2e2',
            color: '#991b1b',
            border: '1px solid #fca5a5',
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          Correo electrónico
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="correo@calidadagua.bo"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            style={{ padding: '9px 11px', borderRadius: 8, border: '1px solid #94a3b8' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          Contraseña
          <input
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: '9px 11px', borderRadius: 8, border: '1px solid #94a3b8' }}
          />
        </label>

        <button
          type="submit"
          disabled={cargando}
          style={{
            marginTop: 4,
            padding: '10px 14px',
            borderRadius: 8,
            border: 'none',
            background: '#0284c7',
            color: '#ffffff',
            fontWeight: 600,
            cursor: cargando ? 'not-allowed' : 'pointer',
            opacity: cargando ? 0.7 : 1,
          }}
        >
          {cargando ? 'Verificando...' : 'Entrar'}
        </button>
      </form>
    </section>
  );
}