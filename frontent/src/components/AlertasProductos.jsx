import { useEffect, useState } from 'react';
import { productoService } from '../services/api';
import { getAllAlertas } from '../utils/productAlerts';
import { useNavigate } from 'react-router-dom';
import './AlertasProductos.css';

const AlertasProductos = () => {
  const [alertas, setAlertas] = useState({
    agotados: [],
    stockBajo: [],
    vencidos: [],
    proximosAVencer: [],
    total: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadAlertas();
    // Recargar alertas cada 5 minutos
    const interval = setInterval(loadAlertas, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const loadAlertas = async () => {
    try {
      const productos = await productoService.getAll();
      const alertasCalculadas = getAllAlertas(productos);
      setAlertas(alertasCalculadas);
    } catch (error) {
      console.error('Error al cargar alertas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerProductos = () => {
    navigate('/productos');
  };

  if (loading) {
    return <div className="alertas-loading">Cargando alertas...</div>;
  }

  if (alertas.total === 0) {
    return (
      <div className="alertas-container">
        <div className="alertas-header">
          <h2>🚨 Alertas de Productos</h2>
        </div>
        <div className="sin-alertas">
          <div className="sin-alertas-icon">✅</div>
          <p>No hay alertas activas. Todos los productos están en buen estado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="alertas-container">
      <div className="alertas-header">
        <h2>🚨 Alertas de Productos</h2>
        <span className="alertas-badge">{alertas.total}</span>
        <button onClick={handleVerProductos} className="btn-ver-productos">
          Ver Productos
        </button>
      </div>

      <div className="alertas-grid">
        {/* Productos Agotados */}
        {alertas.agotados.length > 0 && (
          <div className="alerta-card alerta-critica">
            <div className="alerta-header">
              <span className="alerta-icon">⚠️</span>
              <h3>Productos Agotados</h3>
              <span className="alerta-count">{alertas.agotados.length}</span>
            </div>
            <ul className="alerta-list">
              {alertas.agotados.slice(0, 5).map((producto) => (
                <li key={producto.id}>
                  <strong>{producto.nombre}</strong>
                  <span className="alerta-detail">Stock: 0</span>
                </li>
              ))}
              {alertas.agotados.length > 5 && (
                <li className="alerta-more">
                  +{alertas.agotados.length - 5} más...
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Productos con Stock Bajo */}
        {alertas.stockBajo.length > 0 && (
          <div className="alerta-card alerta-advertencia">
            <div className="alerta-header">
              <span className="alerta-icon">📉</span>
              <h3>Stock Bajo</h3>
              <span className="alerta-count">{alertas.stockBajo.length}</span>
            </div>
            <ul className="alerta-list">
              {alertas.stockBajo.slice(0, 5).map((producto) => (
                <li key={producto.id}>
                  <strong>{producto.nombre}</strong>
                  <span className="alerta-detail">Stock: {producto.stock}</span>
                </li>
              ))}
              {alertas.stockBajo.length > 5 && (
                <li className="alerta-more">
                  +{alertas.stockBajo.length - 5} más...
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Productos Vencidos */}
        {alertas.vencidos.length > 0 && (
          <div className="alerta-card alerta-critica">
            <div className="alerta-header">
              <span className="alerta-icon">❌</span>
              <h3>Productos Vencidos</h3>
              <span className="alerta-count">{alertas.vencidos.length}</span>
            </div>
            <ul className="alerta-list">
              {alertas.vencidos.slice(0, 5).map((producto) => (
                <li key={producto.id}>
                  <strong>{producto.nombre}</strong>
                  <span className="alerta-detail">
                    Vencido hace {producto.diasVencidos} día{producto.diasVencidos > 1 ? 's' : ''}
                  </span>
                </li>
              ))}
              {alertas.vencidos.length > 5 && (
                <li className="alerta-more">
                  +{alertas.vencidos.length - 5} más...
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Productos Próximos a Vencer */}
        {alertas.proximosAVencer.length > 0 && (
          <div className="alerta-card alerta-info">
            <div className="alerta-header">
              <span className="alerta-icon">⏰</span>
              <h3>Próximos a Vencer</h3>
              <span className="alerta-count">{alertas.proximosAVencer.length}</span>
            </div>
            <ul className="alerta-list">
              {alertas.proximosAVencer.slice(0, 5).map((producto) => (
                <li key={producto.id} className={producto.tipoAlerta === 'critico' ? 'alerta-critica-item' : ''}>
                  <strong>{producto.nombre}</strong>
                  <span className="alerta-detail">
                    Vence en {producto.diasRestantes} día{producto.diasRestantes > 1 ? 's' : ''}
                    {producto.tipoAlerta === 'critico' && ' ⚠️ CRÍTICO'}
                  </span>
                </li>
              ))}
              {alertas.proximosAVencer.length > 5 && (
                <li className="alerta-more">
                  +{alertas.proximosAVencer.length - 5} más...
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertasProductos;

