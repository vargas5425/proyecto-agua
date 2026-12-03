import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  actualizarUsuario,
  cambiarEstadoUsuario,
  crearUsuario,
  listarUsuarios,
} from '../../services/adminApi';
import type { RolUsuario, Usuario } from '../../services/adminApi';

interface UsuariosPanelProps {
  onSeleccionarTecnico?: (tecnicoId: string) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function UsuariosPanel({
  onSeleccionarTecnico,
  onSuccess,
  onError,
}: UsuariosPanelProps) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [rol, setRol] = useState<RolUsuario>('TECNICO');
  const [activo, setActivo] = useState(true);
  const [password, setPassword] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargarUsuarios = useCallback(async () => {
    try {
      const lista = await listarUsuarios();
      setUsuarios(lista);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al cargar usuarios');
    }
  }, [onError]);

  useEffect(() => {
    let cancelado = false;
    listarUsuarios()
      .then((lista) => {
        if (!cancelado) setUsuarios(lista);
      })
      .catch((err) => {
        if (!cancelado) {
          onError(err instanceof Error ? err.message : 'Error al cargar usuarios');
        }
      });
    return () => {
      cancelado = true;
    };
  }, [onError]);

  const limpiarFormulario = () => {
    setEditId(null);
    setNombre('');
    setCorreo('');
    setRol('TECNICO');
    setActivo(true);
    setPassword('');
  };

  const iniciarEdicion = (u: Usuario) => {
    setEditId(u.id);
    setNombre(u.nombre);
    setCorreo(u.correo);
    setRol(u.rol);
    setActivo(u.activo);
    setPassword('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    try {
      if (editId) {
        await actualizarUsuario(editId, {
          nombre,
          correo,
          rol,
          activo,
          password: password.trim() || undefined,
        });
        onSuccess('Usuario actualizado correctamente.');
      } else {
        const creado = await crearUsuario({
          nombre,
          correo,
          rol,
          activo,
          password: password.trim() || undefined,
        });
        onSuccess(`Usuario "${creado.nombre}" creado (ID: ${creado.id}).`);
      }
      limpiarFormulario();
      await cargarUsuarios();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al guardar usuario');
    } finally {
      setGuardando(false);
    }
  };

  const handleToggleEstado = async (u: Usuario) => {
    try {
      await cambiarEstadoUsuario(u.id, !u.activo);
      onSuccess(
        `Usuario "${u.nombre}" ${!u.activo ? 'activado' : 'dado de baja'}.`
      );
      await cargarUsuarios();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Error al cambiar estado del usuario');
    }
  };

  return (
    <section className="card" style={{ marginTop: 20 }}>
      <div className="card-header">
        <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
          Gestión de Usuarios (Administradores y Técnicos)
        </h2>
        <span className="badge-step">Usuarios · Admin</span>
      </div>

      <form onSubmit={handleSubmit} className="meta-box" style={{ marginTop: 0 }}>
        <strong style={{ color: '#0f172a' }}>
          {editId ? `Editando usuario (${editId})` : 'Registrar nuevo usuario'}
        </strong>

        <div className="form-grid" style={{ marginTop: 10 }}>
          <div className="field">
            <label htmlFor="usr-nombre">Nombre completo</label>
            <input
              id="usr-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Carla Mendoza"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="usr-correo">Correo electrónico</label>
            <input
              id="usr-correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="Ej. carla@calidadagua.bo"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="usr-rol">Rol</label>
            <select
              id="usr-rol"
              value={rol}
              onChange={(e) => setRol(e.target.value as RolUsuario)}
            >
              <option value="TECNICO">TECNICO</option>
              <option value="ADMINISTRADOR">ADMINISTRADOR</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="usr-pass">
              {editId ? 'Nueva contraseña (opcional)' : 'Contraseña (opcional si se autogenera)'}
            </label>
            <input
              id="usr-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div className="field" style={{ justifyContent: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={activo}
                onChange={(e) => setActivo(e.target.checked)}
              />
              Usuario activo
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button type="submit" className="btn-primary" disabled={guardando}>
            {guardando
              ? 'Guardando...'
              : editId
                ? 'Actualizar Usuario'
                : 'Crear Usuario'}
          </button>
          {editId && (
            <button type="button" className="role-btn" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      <div className="form-stack" style={{ marginTop: 16 }}>
        {usuarios.length === 0 ? (
          <p style={{ color: '#64748b', margin: 0 }}>No hay usuarios registrados todavía.</p>
        ) : (
          usuarios.map((u) => (
            <div key={u.id} className="meta-box" style={{ marginTop: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ color: '#0f172a' }}>{u.nombre}</strong> ({u.rol}) ·{' '}
                  <strong>Estado:</strong> {u.activo ? 'Activo' : 'Inactivo'}
                  <div>
                    <strong>Correo:</strong> {u.correo} · <strong>ID:</strong> {u.id}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {u.rol === 'TECNICO' && onSeleccionarTecnico && (
                    <button
                      type="button"
                      className="role-btn"
                      style={{ border: '1px solid #cbd5e1' }}
                      onClick={() => onSeleccionarTecnico(u.id)}
                    >
                      Usar Técnico
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => iniciarEdicion(u)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="role-btn"
                    style={{ border: '1px solid #cbd5e1' }}
                    onClick={() => handleToggleEstado(u)}
                  >
                    {u.activo ? 'Dar de baja' : 'Activar'}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}