import { useEffect, useState } from 'react';
import { empleadoService } from '../services/api';
import PermissionWrapper from './PermissionWrapper';
import './Empleados.css';

const Empleados = () => {
  const [empleados, setEmpleados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEmpleado, setEditingEmpleado] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    edad: '',
    telefono: '',
    correo: '',
    antiguedad: '',
  });

  useEffect(() => {
    loadEmpleados();
  }, []);

  const loadEmpleados = async () => {
    try {
      const data = await empleadoService.getAll();
      setEmpleados(data);
    } catch (error) {
      console.error('Error al cargar empleados:', error);
      alert('Error al cargar empleados');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const empleadoData = {
        ...formData,
        edad: parseInt(formData.edad),
      };

      if (editingEmpleado) {
        await empleadoService.update(editingEmpleado.id, empleadoData);
      } else {
        await empleadoService.create(empleadoData);
      }
      setShowModal(false);
      setEditingEmpleado(null);
      setFormData({
        nombre: '',
        cedula: '',
        edad: '',
        telefono: '',
        correo: '',
        antiguedad: '',
      });
      loadEmpleados();
    } catch (error) {
      if (error.response?.status === 409) {
        alert('Ya existe un empleado con esta cédula o correo electrónico');
      } else {
        alert(error.response?.data?.message || 'Error al guardar empleado');
      }
    }
  };

  const handleEdit = (empleado) => {
    setEditingEmpleado(empleado);
    setFormData({
      nombre: empleado.nombre || '',
      cedula: empleado.cedula || '',
      edad: empleado.edad || '',
      telefono: empleado.telefono || '',
      correo: empleado.correo || '',
      antiguedad: empleado.antiguedad || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este empleado?')) return;
    try {
      await empleadoService.delete(id);
      loadEmpleados();
    } catch (error) {
      alert('Error al eliminar empleado');
    }
  };

  if (loading) return <div className="loading">Cargando empleados...</div>;

  return (
    <div className="empleados">
      <div className="page-header">
        <h1>Gestión de Empleados</h1>
        <PermissionWrapper permission="empleados">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nuevo Empleado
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
              <th>Edad</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Antigüedad</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {empleados.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-state">
                  No hay empleados registrados
                </td>
              </tr>
            ) : (
              empleados.map((empleado) => (
                <tr key={empleado.id}>
                  <td>{empleado.id}</td>
                  <td>{empleado.nombre}</td>
                  <td>{empleado.cedula}</td>
                  <td>{empleado.edad}</td>
                  <td>{empleado.correo}</td>
                  <td>{empleado.telefono || 'N/A'}</td>
                  <td>{empleado.antiguedad || 'N/A'}</td>
                  <td>
                    <PermissionWrapper permission="empleados">
                      <button onClick={() => handleEdit(empleado)} className="btn-edit">
                        Editar
                      </button>
                      <button onClick={() => handleDelete(empleado.id)} className="btn-delete">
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
            <h2>{editingEmpleado ? 'Editar Empleado' : 'Nuevo Empleado'}</h2>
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
                  disabled={!!editingEmpleado}
                  placeholder="Número de cédula (único)"
                />
                {editingEmpleado && (
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    La cédula no se puede modificar
                  </small>
                )}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Edad *</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={formData.edad}
                    onChange={(e) => setFormData({ ...formData, edad: e.target.value })}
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
                <label>Correo *</label>
                <input
                  type="email"
                  value={formData.correo}
                  onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Antigüedad *</label>
                <input
                  type="date"
                  value={formData.antiguedad}
                  onChange={(e) => setFormData({ ...formData, antiguedad: e.target.value })}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  {editingEmpleado ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingEmpleado(null);
                    setFormData({
                      nombre: '',
                      cedula: '',
                      edad: '',
                      telefono: '',
                      correo: '',
                      antiguedad: '',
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

export default Empleados;
