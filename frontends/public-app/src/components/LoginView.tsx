import { useState, type CSSProperties, type FormEvent } from 'react';
import { iniciarSesion, type SesionUsuario } from '../services/publicApi';

interface LoginViewProps {
  onLoginExitoso: (sesion: SesionUsuario) => void;
  onVolverPublico: () => void;
}

export function LoginView({ onLoginExitoso, onVolverPublico }: LoginViewProps) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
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

  const inputStyle: CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid #cbd5e1',
    background: '#f8fafc',
    color: '#0f172a',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease',
  };

  return (
    <section
      style={{
        minHeight: 'calc(100vh - 48px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 430,
          padding: '28px 26px',
          borderRadius: 18,
          border: '1px solid rgba(255, 255, 255, 0.75)',
          background: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.14)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '5px 10px',
              borderRadius: 999,
              background: '#e0f2fe',
              color: '#0369a1',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.02em',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#0284c7',
              }}
            />
            Calidad del Agua
          </span>

          <button
            type="button"
            onClick={onVolverPublico}
            style={{
              padding: '7px 12px',
              borderRadius: 9,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#334155',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Portal Público
          </button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <h2
            style={{
              margin: 0,
              fontSize: '1.5rem',
              fontWeight: 700,
              color: '#0f172a',
              letterSpacing: '-0.02em',
            }}
          >
            Iniciar sesión
          </h2>
          <p
            style={{
              margin: '6px 0 0',
              color: '#475569',
              fontSize: '0.92rem',
              lineHeight: 1.45,
            }}
          >
            Ingresa tus credenciales institucionales para acceder al panel.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: '11px 13px',
              borderRadius: 10,
              marginBottom: 16,
              background: '#fef2f2',
              color: '#991b1b',
              border: '1px solid #fecaca',
              fontSize: '0.88rem',
              lineHeight: 1.4,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              fontWeight: 600,
              fontSize: '0.88rem',
              color: '#1e293b',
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
              style={inputStyle}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#0284c7';
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.16)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#cbd5e1';
                e.currentTarget.style.background = '#f8fafc';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </label>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              fontWeight: 600,
              fontSize: '0.88rem',
              color: '#1e293b',
            }}
          >
            Contraseña
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={mostrarPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ ...inputStyle, paddingRight: 68 }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#0284c7';
                  e.currentTarget.style.background = '#ffffff';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(2, 132, 199, 0.16)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#cbd5e1';
                  e.currentTarget.style.background = '#f8fafc';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: 10,
                  padding: '4px 6px',
                  border: 'none',
                  background: 'transparent',
                  color: '#0284c7',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {mostrarPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={cargando}
            style={{
              marginTop: 6,
              padding: '11px 16px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
              color: '#ffffff',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: cargando ? 'not-allowed' : 'pointer',
              opacity: cargando ? 0.72 : 1,
              boxShadow: '0 8px 18px rgba(2, 132, 199, 0.28)',
            }}
          >
            {cargando ? 'Verificando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </section>
  );
}