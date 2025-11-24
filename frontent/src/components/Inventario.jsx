import { useEffect, useState } from 'react';
import { inventarioService, empleadoService, productoService } from '../services/api';
import PermissionWrapper from './PermissionWrapper';
import './Inventario.css';

const Inventario = () => {
  const [inventarios, setInventarios] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    responsableId: '',
    descripcion: '',
    productoIds: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [inventariosData, empleadosData, productosData] = await Promise.all([
        inventarioService.getAll(),
        empleadoService.getAll(),
        productoService.getAll(),
      ]);
      setInventarios(inventariosData);
      setEmpleados(empleadosData);
      setProductos(productosData);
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
      const inventarioData = {
        ...formData,
        responsableId: parseInt(formData.responsableId),
        productoIds: formData.productoIds.map(id => parseInt(id)),
      };

      await inventarioService.create(inventarioData);
      setShowModal(false);
      setFormData({
        responsableId: '',
        descripcion: '',
        productoIds: [],
      });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al crear inventario');
    }
  };

  const toggleProducto = (productoId) => {
    setFormData(prev => ({
      ...prev,
      productoIds: prev.productoIds.includes(productoId)
        ? prev.productoIds.filter(id => id !== productoId)
        : [...prev.productoIds, productoId],
    }));
  };

  if (loading) {
    return <div className="loading">Cargando inventarios...</div>;
  }

  return (
    <div className="inventario">
      <div className="page-header">
        <h1>Gestión de Inventario</h1>
        <PermissionWrapper permission="inventario">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nuevo Inventario
          </button>
        </PermissionWrapper>
      </div>

      <div className="inventarios-grid">
        {inventarios.length === 0 ? (
          <div className="empty-state">No hay inventarios registrados</div>
        ) : (
          inventarios.map((inventario) => (
            <div key={inventario.id} className="inventario-card">
              <h3>Inventario #{inventario.id}</h3>
              <p><strong>Responsable:</strong> {inventario.responsable?.nombre || 'N/A'}</p>
              <p><strong>Descripción:</strong> {inventario.descripcion || 'Sin descripción'}</p>
              <p><strong>Productos:</strong> {inventario.productos?.length || 0}</p>
              <div className="productos-preview">
                {inventario.productos?.slice(0, 3).map((producto) => (
                  <span key={producto.id} className="producto-tag">
                    {producto.nombre}
                  </span>
                ))}
                {inventario.productos?.length > 3 && (
                  <span className="producto-tag">+{inventario.productos.length - 3} más</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Nuevo Inventario</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Responsable *</label>
                <select
                  value={formData.responsableId}
                  onChange={(e) => setFormData({ ...formData, responsableId: e.target.value })}
                  required
                >
                  <option value="">Seleccione un responsable</option>
                  {empleados.map((empleado) => (
                    <option key={empleado.id} value={empleado.id}>
                      {empleado.nombre} - {empleado.cedula}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Productos</label>
                <div className="productos-list">
                  {productos.map((producto) => (
                    <label key={producto.id} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.productoIds.includes(producto.id.toString())}
                        onChange={() => toggleProducto(producto.id.toString())}
                      />
                      {producto.nombre} - Stock: {producto.stock}
                    </label>
                  ))}
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Crear Inventario</button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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

export default Inventario;

