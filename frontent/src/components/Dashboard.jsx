import { useEffect, useState } from 'react';
import { productoService, ventaService, contabilidadService } from '../services/api';
import AlertasProductos from './AlertasProductos';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    productos: 0,
    ventas: 0,
    ingresos: 0,
    gastos: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [productos, ventas, contabilidad] = await Promise.all([
          productoService.getAll(),
          ventaService.getAll(),
          contabilidadService.getAll(),
        ]);

        const totalIngresos = contabilidad
          .filter(c => c.tipoMovimiento === 'INGRESO')
          .reduce((sum, c) => sum + (c.ingresos || 0), 0);

        const totalGastos = contabilidad
          .filter(c => c.tipoMovimiento === 'GASTO')
          .reduce((sum, c) => sum + (c.gastos || 0), 0);

        setStats({
          productos: productos.length,
          ventas: ventas.length,
          ingresos: totalIngresos,
          gastos: totalGastos,
        });
      } catch (error) {
        console.error('Error al cargar estadísticas:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <AlertasProductos />
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>Productos</h3>
            <p className="stat-value">{stats.productos}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Ventas</h3>
            <p className="stat-value">{stats.ventas}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>Ingresos</h3>
            <p className="stat-value">${stats.ingresos.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📉</div>
          <div className="stat-content">
            <h3>Gastos</h3>
            <p className="stat-value">${stats.gastos.toLocaleString()}</p>
          </div>
        </div>
      </div>
      <div className="balance-card">
        <h2>Balance</h2>
        <p className="balance-value">
          ${(stats.ingresos - stats.gastos).toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default Dashboard;

