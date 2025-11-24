import { useEffect, useState } from 'react';
import { usuarioService, rolService } from '../services/api';
import PermissionWrapper from './PermissionWrapper';
import './Usuarios.css';

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState(null);
  const [formData, setFormData] = useState({
    user: '',
    password: '',
    email: '',
    nombre: '',
    apellido: '',
    activo: true,
    rolIds: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usuariosData, rolesData] = await Promise.all([
        usuarioService.getAll(),
        rolService.getAll(),
      ]);
      setUsuarios(usuariosData);
      setRoles(rolesData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Debug: verificar el estado de los roles
      console.log('formData.rolIds:', formData.rolIds);
      console.log('roles disponibles:', roles);
      
      // Validar que se haya seleccionado al menos un rol ANTES de construir el objeto
      if (!formData.rolIds || formData.rolIds.length === 0) {
        alert('Debe seleccionar al menos un rol');
        return;
      }

      // Convertir rolIds a números
      const rolIdsNumericos = formData.rolIds.map(id => parseInt(id));
      
      // Debug: verificar el password antes de construir el objeto
      console.log('formData.password antes de construir:', formData.password ? '***' : 'VACÍO');
      console.log('formData.password length:', formData.password?.length || 0);
      console.log('rolIds a enviar:', rolIdsNumericos);
      
      // Construir objeto de usuario (ahora usa CreateUsuarioRequest con rolIds)
      const usuarioData = {
        user: formData.user.trim(),
        password: formData.password ? formData.password.trim() : '', // Asegurar que el password se incluya
        email: formData.email.trim(),
        nombre: formData.nombre.trim(),
        apellido: formData.apellido.trim(),
        activo: formData.activo,
        rolIds: rolIdsNumericos, // Enviar solo los IDs de los roles
      };
      
      // Debug: verificar que el password esté presente después de construir
      console.log('usuarioData.password después de construir:', usuarioData.password ? '***' : 'VACÍO');
      console.log('usuarioData.password length:', usuarioData.password?.length || 0);
      console.log('usuarioData completo (sin password):', { ...usuarioData, password: '***' });
      
      // Debug: verificar que el password esté presente
      if (!editingUsuario && (!usuarioData.password || usuarioData.password.trim() === '')) {
        console.error('ERROR: Password está vacío antes de enviar');
        console.error('formData completo:', formData);
        alert('Error: La contraseña no se capturó correctamente. Por favor, intente nuevamente.');
        return;
      }

      // Solo incluir password al crear un nuevo usuario
      if (editingUsuario) {
        // Al editar, validar campos requeridos
        if (!usuarioData.nombre || usuarioData.nombre.trim() === '') {
          alert('El nombre es requerido');
          return;
        }
        if (!usuarioData.apellido || usuarioData.apellido.trim() === '') {
          alert('El apellido es requerido');
          return;
        }
        // Al editar, no se envía el password (se mantiene el existente)
        const { password, ...dataToUpdate } = usuarioData;
        await usuarioService.update(editingUsuario.id, dataToUpdate);
      } else {
        // Al crear, validar todos los campos requeridos
        if (!usuarioData.password || usuarioData.password.trim() === '') {
          alert('La contraseña es requerida');
          return;
        }
        if (!usuarioData.nombre || usuarioData.nombre.trim() === '') {
          alert('El nombre es requerido');
          return;
        }
        if (!usuarioData.apellido || usuarioData.apellido.trim() === '') {
          alert('El apellido es requerido');
          return;
        }
        // Asegurar que el password se envíe correctamente
        console.log('Datos a enviar:', { ...usuarioData, password: usuarioData.password ? '***' : 'VACÍO' });
        await usuarioService.create(usuarioData);
      }
      setShowModal(false);
      setEditingUsuario(null);
      setFormData({
        user: '',
        password: '',
        email: '',
        nombre: '',
        apellido: '',
        activo: true,
        rolIds: [],
      });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al guardar usuario');
    }
  };

  const handleEdit = (usuario) => {
    setEditingUsuario(usuario);
      setFormData({
        user: usuario.user || '',
        password: '', // No se muestra la contraseña al editar por seguridad
        email: usuario.email || '',
        nombre: usuario.nombre || '',
        apellido: usuario.apellido || '',
        activo: usuario.activo !== undefined ? usuario.activo : true,
        rolIds: usuario.roles?.map(r => r.id.toString()) || [],
      });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este usuario?')) return;
    try {
      await usuarioService.delete(id);
      loadData();
    } catch (error) {
      alert('Error al eliminar usuario');
    }
  };

  const toggleRol = (rolId) => {
    setFormData(prev => {
      const newRolIds = prev.rolIds.includes(rolId)
        ? prev.rolIds.filter(id => id !== rolId)
        : [...prev.rolIds, rolId];
      console.log('toggleRol - rolId:', rolId, 'nuevos rolIds:', newRolIds);
      return {
        ...prev,
        rolIds: newRolIds,
      };
    });
  };

  if (loading) return <div className="loading">Cargando usuarios...</div>;

  return (
    <div className="usuarios">
      <div className="page-header">
        <h1>Gestión de Usuarios</h1>
        <PermissionWrapper permission="usuarios">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nuevo Usuario
          </button>
        </PermissionWrapper>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Email</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Roles</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-state">
                  No hay usuarios registrados
                </td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.id}</td>
                  <td>{usuario.user}</td>
                  <td>{usuario.email}</td>
                  <td>{usuario.nombre || 'N/A'}</td>
                  <td>{usuario.apellido || 'N/A'}</td>
                  <td>
                    {usuario.roles?.map(r => (
                      <span key={r.id} className="rol-badge">
                        {r.nombre}
                      </span>
                    )) || 'Sin roles'}
                  </td>
                  <td>
                    <span className={`badge ${usuario.activo ? 'badge-active' : 'badge-inactive'}`}>
                      {usuario.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <PermissionWrapper permission="usuarios">
                      <button onClick={() => handleEdit(usuario)} className="btn-edit">
                        Editar
                      </button>
                      <button onClick={() => handleDelete(usuario.id)} className="btn-delete">
                        Eliminar
                      </button>
                    </PermissionWrapper>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingUsuario ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Usuario *</label>
                <input
                  type="text"
                  value={formData.user}
                  onChange={(e) => setFormData({ ...formData, user: e.target.value })}
                  required
                  disabled={!!editingUsuario}
                />
              </div>
              {!editingUsuario && (
                <div className="form-group">
                  <label>Contraseña *</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingUsuario}
                    placeholder="Ingrese la contraseña"
                  />
                </div>
              )}
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre *</label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Apellido *</label>
                  <input
                    type="text"
                    value={formData.apellido}
                    onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Estado *</label>
                <select
                  value={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.value === 'true' })}
                  required
                >
                  <option value={true}>Activo</option>
                  <option value={false}>Inactivo</option>
                </select>
              </div>
              <div className="form-group">
                <label>Roles *</label>
                <div className="roles-list">
                  {roles.map((rol) => (
                    <label key={rol.id} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.rolIds.includes(rol.id.toString())}
                        onChange={() => toggleRol(rol.id.toString())}
                      />
                      {rol.nombre} - {rol.descripcion}
                    </label>
                  ))}
                </div>
                {formData.rolIds.length === 0 && (
                  <small style={{ color: '#f44336', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                    Debe seleccionar al menos un rol
                  </small>
                )}
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  {editingUsuario ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingUsuario(null);
                    setFormData({
                      user: '',
                      password: '',
                      email: '',
                      nombre: '',
                      apellido: '',
                      activo: true,
                      rolIds: [],
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Usuarios;

