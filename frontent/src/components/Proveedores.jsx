import { useEffect, useState } from 'react';
import { proveedorService } from '../services/api';
import PermissionWrapper from './PermissionWrapper';
import './Proveedores.css';

const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProveedor, setEditingProveedor] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    ubicacion: '',
    antiguedad: '',
    ultimaEntrega: '',
    nit: '',
    telefono: '',
    correo: '',
  });

  useEffect(() => {
    loadProveedores();
  }, []);

  const loadProveedores = async () => {
    try {
      const data = await proveedorService.getAll();
      setProveedores(data);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
      alert('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const proveedorData = {
        ...formData,
        ultimaEntrega: formData.ultimaEntrega || null,
        nit: formData.nit || null,
        telefono: formData.telefono || null,
        correo: formData.correo || null,
      };

      if (editingProveedor) {
        await proveedorService.update(editingProveedor.id, proveedorData);
      } else {
        await proveedorService.create(proveedorData);
      }
      setShowModal(false);
      setEditingProveedor(null);
      setFormData({
        nombre: '',
        ubicacion: '',
        antiguedad: '',
        ultimaEntrega: '',
        nit: '',
        telefono: '',
        correo: '',
      });
      loadProveedores();
    } catch (error) {
      if (error.response?.status === 409) {
        alert('Ya existe un proveedor con este NIT');
      } else {
        alert(error.response?.data?.message || 'Error al guardar proveedor');
      }
    }
  };

  const handleEdit = (proveedor) => {
    setEditingProveedor(proveedor);
    setFormData({
      nombre: proveedor.nombre || '',
      ubicacion: proveedor.ubicacion || '',
      antiguedad: proveedor.antiguedad || '',
      ultimaEntrega: proveedor.ultimaEntrega || '',
      nit: proveedor.nit || '',
      telefono: proveedor.telefono || '',
      correo: proveedor.correo || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este proveedor?')) return;
    try {
      await proveedorService.delete(id);
      loadProveedores();
    } catch (error) {
      alert('Error al eliminar proveedor');
    }
  };

  if (loading) return <div className="loading">Cargando proveedores...</div>;

  return (
    <div className="proveedores">
      <div className="page-header">
        <h1>Gestión de Proveedores</h1>
        <PermissionWrapper permission="proveedores">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nuevo Proveedor
          </button>
        </PermissionWrapper>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Ubicación</th>
              <th>NIT</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Antigüedad</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {proveedores.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-state">
                  No hay proveedores registrados
                </td>
              </tr>
            ) : (
              proveedores.map((proveedor) => (
                <tr key={proveedor.id}>
                  <td>{proveedor.id}</td>
                  <td>{proveedor.nombre}</td>
                  <td>{proveedor.ubicacion}</td>
                  <td>{proveedor.nit || 'N/A'}</td>
                  <td>{proveedor.correo || 'N/A'}</td>
                  <td>{proveedor.telefono || 'N/A'}</td>
                  <td>{proveedor.antiguedad || 'N/A'}</td>
                  <td>
                    <PermissionWrapper permission="proveedores">
                      <button onClick={() => handleEdit(proveedor)} className="btn-edit">
                        Editar
                      </button>
                      <button onClick={() => handleDelete(proveedor.id)} className="btn-delete">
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
            <h2>{editingProveedor ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
            <form onSubmit={handleSubmit}>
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
                <label>Ubicación *</label>
                <input
                  type="text"
                  value={formData.ubicacion}
                  onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Antigüedad *</label>
                  <input
                    type="date"
                    value={formData.antiguedad}
                    onChange={(e) => setFormData({ ...formData, antiguedad: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Última Entrega</label>
                  <input
                    type="date"
                    value={formData.ultimaEntrega}
                    onChange={(e) => setFormData({ ...formData, ultimaEntrega: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>NIT</label>
                <input
                  type="text"
                  value={formData.nit}
                  onChange={(e) => setFormData({ ...formData, nit: e.target.value })}
                  placeholder="Número de identificación tributaria (único)"
                  disabled={!!editingProveedor}
                />
                {editingProveedor && (
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    El NIT no se puede modificar
                  </small>
                )}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Correo</label>
                  <input
                    type="email"
                    value={formData.correo}
                    onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  {editingProveedor ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingProveedor(null);
                    setFormData({
                      nombre: '',
                      ubicacion: '',
                      antiguedad: '',
                      ultimaEntrega: '',
                      nit: '',
                      telefono: '',
                      correo: '',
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

export default Proveedores;
