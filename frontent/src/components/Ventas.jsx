import { useEffect, useState } from 'react';
import { ventaService, clienteService, empleadoService, productoService } from '../services/api';
import PermissionWrapper from './PermissionWrapper';
import './Ventas.css';

const Ventas = () => {
  const [ventas, setVentas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    clienteId: '',
    vendedorId: '',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0],
    valorVenta: '',
    productoIds: [],
    estado: 'PENDIENTE',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ventasData, clientesData, empleadosData, productosData] = await Promise.all([
        ventaService.getAll(),
        clienteService.getAll(),
        empleadoService.getAll(),
        productoService.getAll(),
      ]);
      setVentas(ventasData);
      setClientes(clientesData);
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
      const ventaData = {
        ...formData,
        clienteId: parseInt(formData.clienteId),
        vendedorId: parseInt(formData.vendedorId),
        valorVenta: parseFloat(formData.valorVenta),
        productoIds: formData.productoIds.map(id => parseInt(id)),
      };

      await ventaService.create(ventaData);
      setShowModal(false);
      setFormData({
        clienteId: '',
        vendedorId: '',
        descripcion: '',
        fecha: new Date().toISOString().split('T')[0],
        valorVenta: '',
        productoIds: [],
        estado: 'PENDIENTE',
      });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al crear venta');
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

  // Calcular el valor total automáticamente cuando cambien los productos seleccionados
  useEffect(() => {
    if (productos.length > 0 && formData.productoIds.length > 0) {
      const valorTotal = formData.productoIds.reduce((total, productoId) => {
        const producto = productos.find(p => p.id.toString() === productoId.toString());
        return total + (producto?.precio || 0);
      }, 0);
      setFormData(prev => ({
        ...prev,
        valorVenta: valorTotal.toFixed(2),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        valorVenta: '',
      }));
    }
  }, [formData.productoIds, productos]);

  if (loading) {
    return <div className="loading">Cargando ventas...</div>;
  }

  return (
    <div className="ventas">
      <div className="page-header">
        <h1>Gestión de Ventas</h1>
        <PermissionWrapper permission="ventas">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nueva Venta
          </button>
        </PermissionWrapper>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Vendedor</th>
              <th>Descripción</th>
              <th>Fecha</th>
              <th>Valor</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {ventas.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-state">
                  No hay ventas registradas
                </td>
              </tr>
            ) : (
              ventas.map((venta) => (
                <tr key={venta.id}>
                  <td>{venta.id}</td>
                  <td>{venta.cliente?.nombre || 'N/A'}</td>
                  <td>{venta.vendedor?.nombre || 'N/A'}</td>
                  <td>{venta.descripcion}</td>
                  <td>{venta.fecha}</td>
                  <td>${venta.valorVenta?.toLocaleString()}</td>
                  <td>
                    <span className={`badge badge-${venta.estado?.toLowerCase()}`}>
                      {venta.estado}
                    </span>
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
            <h2>Nueva Venta</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Cliente *</label>
                <select
                  value={formData.clienteId}
                  onChange={(e) => setFormData({ ...formData, clienteId: e.target.value })}
                  required
                >
                  <option value="">Seleccione un cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombre} - {cliente.cedula}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Vendedor *</label>
                <select
                  value={formData.vendedorId}
                  onChange={(e) => setFormData({ ...formData, vendedorId: e.target.value })}
                  required
                >
                  <option value="">Seleccione un vendedor</option>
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
              <div className="form-row">
                <div className="form-group">
                  <label>Fecha *</label>
                  <input
                    type="date"
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Valor Venta *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.valorVenta}
                    onChange={(e) => setFormData({ ...formData, valorVenta: e.target.value })}
                    readOnly
                    required
                    style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Estado</label>
                <select
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                >
                  <option value="PENDIENTE">Pendiente</option>
                  <option value="COMPLETADA">Completada</option>
                  <option value="CANCELADA">Cancelada</option>
                </select>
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
                      {producto.nombre} - ${producto.precio?.toLocaleString()}
                    </label>
                  ))}
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Crear Venta</button>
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

export default Ventas;

