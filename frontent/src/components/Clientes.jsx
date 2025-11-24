import { useEffect, useState } from 'react';
import { clienteService } from '../services/api';
import PermissionWrapper from './PermissionWrapper';
import './Clientes.css';

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCliente, setEditingCliente] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    telefono: '',
    correo: '',
    direccion: '',
  });

  useEffect(() => {
    loadClientes();
  }, []);

  const loadClientes = async () => {
    try {
      const data = await clienteService.getAll();
      setClientes(data);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
      alert('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCliente) {
        await clienteService.update(editingCliente.id, formData);
      } else {
        await clienteService.create(formData);
      }
      setShowModal(false);
      setEditingCliente(null);
      setFormData({
        nombre: '',
        cedula: '',
        telefono: '',
        correo: '',
        direccion: '',
      });
      loadClientes();
    } catch (error) {
      if (error.response?.status === 409) {
        alert('Ya existe un cliente con esta cédula o correo electrónico');
      } else {
        alert(error.response?.data?.message || 'Error al guardar cliente');
      }
    }
  };

  const handleEdit = (cliente) => {
    setEditingCliente(cliente);
    setFormData({
      nombre: cliente.nombre || '',
      cedula: cliente.cedula || '',
      telefono: cliente.telefono || '',
      correo: cliente.correo || '',
      direccion: cliente.direccion || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este cliente?')) return;
    try {
      await clienteService.delete(id);
      loadClientes();
    } catch (error) {
      alert('Error al eliminar cliente');
    }
  };

  if (loading) return <div className="loading">Cargando clientes...</div>;

  return (
    <div className="clientes">
      <div className="page-header">
        <h1>Gestión de Clientes</h1>
        <PermissionWrapper permission="clientes">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nuevo Cliente
          </button>
        </PermissionWrapper>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Cédula</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Dirección</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clientes.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-state">
                  No hay clientes registrados
                </td>
              </tr>
            ) : (
              clientes.map((cliente) => (
                <tr key={cliente.id}>
                  <td>{cliente.id}</td>
                  <td>{cliente.nombre}</td>
                  <td>{cliente.cedula}</td>
                  <td>{cliente.correo}</td>
                  <td>{cliente.telefono || 'N/A'}</td>
                  <td>{cliente.direccion || 'N/A'}</td>
                  <td>
                    <PermissionWrapper permission="clientes">
                      <button onClick={() => handleEdit(cliente)} className="btn-edit">
                        Editar
                      </button>
                      <button onClick={() => handleDelete(cliente.id)} className="btn-delete">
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
            <h2>{editingCliente ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>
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
                <label>Cédula *</label>
                <input
                  type="text"
                  value={formData.cedula}
                  onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
                  required
                  disabled={!!editingCliente}
                  placeholder="Número de cédula (único)"
                />
                {editingCliente && (
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    La cédula no se puede modificar
                  </small>
                )}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Correo *</label>
                  <input
                    type="email"
                    value={formData.correo}
                    onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Teléfono *</label>
                  <input
                    type="text"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <textarea
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  {editingCliente ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingCliente(null);
                    setFormData({
                      nombre: '',
                      cedula: '',
                      telefono: '',
                      correo: '',
                      direccion: '',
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

export default Clientes;

