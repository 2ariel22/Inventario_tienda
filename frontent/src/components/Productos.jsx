import { useEffect, useState } from 'react';
import { productoService } from '../services/api';
import { usePermissions } from '../hooks/usePermissions';
import PermissionWrapper from './PermissionWrapper';
import { getTipoAlertaProducto, getMensajeAlerta } from '../utils/productAlerts';
import './Productos.css';

const Productos = () => {
  const { hasPermission, isAdmin } = usePermissions();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    fechaExpiracion: '',
    fechaVencimiento: '',
    categoria: '',
    stock: '',
    precio: '',
  });

  useEffect(() => {
    loadProductos();
  }, []);

  const loadProductos = async () => {
    try {
      const data = await productoService.getAll();
      setProductos(data);
    } catch (error) {
      console.error('Error al cargar productos:', error);
      alert('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productoData = {
        ...formData,
        stock: parseInt(formData.stock),
        precio: parseFloat(formData.precio),
      };

      if (editingProduct) {
        await productoService.update(editingProduct.id, productoData);
      } else {
        await productoService.create(productoData);
      }

      setShowModal(false);
      setEditingProduct(null);
      setFormData({
        nombre: '',
        fechaExpiracion: '',
        fechaVencimiento: '',
        categoria: '',
        stock: '',
        precio: '',
      });
      loadProductos();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al guardar producto');
    }
  };

  const handleEdit = (producto) => {
    setEditingProduct(producto);
    setFormData({
      nombre: producto.nombre || '',
      fechaExpiracion: producto.fechaExpiracion || '',
      fechaVencimiento: producto.fechaVencimiento || '',
      categoria: producto.categoria || '',
      stock: producto.stock || '',
      precio: producto.precio || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este producto?')) return;

    try {
      await productoService.delete(id);
      loadProductos();
    } catch (error) {
      alert('Error al eliminar producto');
    }
  };

  if (loading) {
    return <div className="loading">Cargando productos...</div>;
  }

  return (
    <div className="productos">
      <div className="page-header">
        <h1>Gestión de Productos</h1>
        <PermissionWrapper permission="productos">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nuevo Producto
          </button>
        </PermissionWrapper>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Precio</th>
              <th>Fecha Expiración</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-state">
                  No hay productos registrados
                </td>
              </tr>
            ) : (
              productos.map((producto) => {
                const tipoAlerta = getTipoAlertaProducto(producto);
                const mensajeAlerta = getMensajeAlerta(producto);
                
                return (
                  <tr key={producto.id} className={tipoAlerta ? `producto-alerta producto-alerta-${tipoAlerta}` : ''}>
                    <td>{producto.id}</td>
                    <td>
                      {producto.nombre}
                      {tipoAlerta && (
                        <span className={`alerta-badge alerta-badge-${tipoAlerta}`} title={mensajeAlerta}>
                          {tipoAlerta === 'agotado' && '⚠️'}
                          {tipoAlerta === 'stock-bajo' && '📉'}
                          {tipoAlerta === 'vencido' && '❌'}
                          {tipoAlerta === 'proximo-vencer-critico' && '🔴'}
                          {tipoAlerta === 'proximo-vencer' && '⏰'}
                        </span>
                      )}
                    </td>
                    <td>{producto.categoria}</td>
                    <td>
                      <span className={tipoAlerta === 'agotado' ? 'stock-agotado' : tipoAlerta === 'stock-bajo' ? 'stock-bajo' : ''}>
                        {producto.stock}
                      </span>
                    </td>
                    <td>${producto.precio?.toLocaleString()}</td>
                    <td>
                      {producto.fechaExpiracion || producto.fechaVencimiento || 'N/A'}
                      {tipoAlerta && (tipoAlerta.includes('vencer') || tipoAlerta === 'vencido') && (
                        <span className="fecha-alerta" title={mensajeAlerta}>
                          {' '}
                          {tipoAlerta === 'vencido' && '❌'}
                          {tipoAlerta === 'proximo-vencer-critico' && '🔴'}
                          {tipoAlerta === 'proximo-vencer' && '⏰'}
                        </span>
                      )}
                    </td>
                    <td>
                      {mensajeAlerta && (
                        <span className={`estado-alerta estado-alerta-${tipoAlerta}`} title={mensajeAlerta}>
                          {mensajeAlerta}
                        </span>
                      )}
                      {!mensajeAlerta && <span className="estado-ok">✓ OK</span>}
                    </td>
                    <td>
                      <PermissionWrapper permission="productos">
                        <button
                          onClick={() => handleEdit(producto)}
                          className="btn-edit"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(producto.id)}
                          className="btn-delete"
                        >
                          Eliminar
                        </button>
                      </PermissionWrapper>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) =>
                    setFormData({ ...formData, nombre: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Categoría</label>
                <input
                  type="text"
                  value={formData.categoria}
                  onChange={(e) =>
                    setFormData({ ...formData, categoria: e.target.value })
                  }
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Precio</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.precio}
                    onChange={(e) =>
                      setFormData({ ...formData, precio: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Fecha Expiración</label>
                  <input
                    type="date"
                    value={formData.fechaExpiracion}
                    onChange={(e) =>
                      setFormData({ ...formData, fechaExpiracion: e.target.value })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Fecha Vencimiento</label>
                  <input
                    type="date"
                    value={formData.fechaVencimiento}
                    onChange={(e) =>
                      setFormData({ ...formData, fechaVencimiento: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  {editingProduct ? 'Actualizar' : 'Crear'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingProduct(null);
                    setFormData({
                      nombre: '',
                      fechaExpiracion: '',
                      fechaVencimiento: '',
                      categoria: '',
                      stock: '',
                      precio: '',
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

export default Productos;

