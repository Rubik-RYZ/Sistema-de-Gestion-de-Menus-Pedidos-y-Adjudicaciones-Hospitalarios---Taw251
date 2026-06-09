import { useUsuarios, useCambiarRol } from '../../hooks/useAuth';
import { type RolUsuario } from '../../types';

export default function UsuariosView() {
  const { data: usuarios, isLoading } = useUsuarios();
  const { mutate: cambiarRol, isPending } = useCambiarRol();

  const handleRoleChange = (id: number, newRol: RolUsuario) => {
    if (confirm(`¿Estás seguro de cambiar el rol a ${newRol}?`)) {
      cambiarRol({ id, rol: newRol });
    }
  };

  if (isLoading) return <div style={{ padding: 24 }}>Cargando usuarios...</div>;

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 24 }}>Gestión de Usuarios</h1>
      <div className="card-modulo" style={{ overflowX: 'auto' }}>
        <table className="tabla-datos">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Estado</th>
              <th>Confirmado</th>
              <th>Rol Actual</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {usuarios?.map((u: any) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nombre}</td>
                <td>{u.email}</td>
                <td>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: 12,
                    fontSize: 12,
                    background: u.activo ? '#d1fae5' : '#fee2e2',
                    color: u.activo ? '#065f46' : '#991b1b',
                  }}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>{u.confirmado ? 'Sí' : 'No'}</td>
                <td style={{ fontWeight: 700 }}>{u.rol}</td>
                <td>
                  <select
                    value={u.rol}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as RolUsuario)}
                    disabled={isPending}
                    style={{
                      padding: '4px 8px',
                      borderRadius: 4,
                      border: '1px solid var(--color-outline-variant)',
                    }}
                  >
                    <option value="NUTRICIONISTA">NUTRICIONISTA</option>
                    <option value="ADMIN">ADMINISTRADOR</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
