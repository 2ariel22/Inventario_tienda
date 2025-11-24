import { useState } from 'react';
import {
  generateInventarioReport,
  generateVentasReport,
  generateProveedoresReport,
  generateComprasReport,
  generateRendimientoProveedoresReport,
} from '../utils/reportGenerators';
import './Informes.css';

const Informes = () => {
  const [tipoInforme, setTipoInforme] = useState('');
  const [loading, setLoading] = useState(false);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [error, setError] = useState('');

  const tiposInforme = [
    {
      id: 'inventario',
      nombre: 'Inventario',
      descripcion: 'Análisis completo del inventario, productos agotados, stock bajo y vencidos',
      icono: '📦',
      requiereFechas: false,
    },
    {
      id: 'ventas',
      nombre: 'Ventas',
      descripcion: 'Reporte detallado de ventas, rendimiento por vendedor y análisis de ingresos',
      icono: '💰',
      requiereFechas: true,
    },
    {
      id: 'proveedores',
      nombre: 'Proveedores',
      descripcion: 'Listado completo de proveedores con información de contacto',
      icono: '🏢',
      requiereFechas: false,
    },
    {
      id: 'compras',
      nombre: 'Compras',
      descripcion: 'Análisis de compras y gastos, incluyendo análisis mensual',
      icono: '🛒',
      requiereFechas: true,
    },
    {
      id: 'rendimiento-proveedores',
      nombre: 'Rendimiento de Proveedores',
      descripcion: 'Evaluación del rendimiento y análisis de compras por proveedor',
      icono: '📊',
      requiereFechas: true,
    },
  ];

  const handleGenerar = async () => {
    if (!tipoInforme) {
      setError('Por favor seleccione un tipo de informe');
      return;
    }

    const informe = tiposInforme.find((t) => t.id === tipoInforme);
    if (informe.requiereFechas && (!fechaInicio || !fechaFin)) {
      setError('Por favor seleccione un rango de fechas');
      return;
    }

    setError('');
    setLoading(true);

    try {
      switch (tipoInforme) {
        case 'inventario':
          await generateInventarioReport();
          break;
        case 'ventas':
          await generateVentasReport(fechaInicio, fechaFin);
          break;
        case 'proveedores':
          await generateProveedoresReport();
          break;
        case 'compras':
          await generateComprasReport(fechaInicio, fechaFin);
          break;
        case 'rendimiento-proveedores':
          await generateRendimientoProveedoresReport(fechaInicio, fechaFin);
          break;
        default:
          throw new Error('Tipo de informe no válido');
      }
    } catch (err) {
      console.error('Error al generar informe:', err);
      const errorMessage = err.message || 'Error desconocido';
      setError(`Error al generar el informe: ${errorMessage}. Por favor intente nuevamente.`);
    } finally {
      setLoading(false);
    }
  };

  const informeSeleccionado = tiposInforme.find((t) => t.id === tipoInforme);

  return (
    <div className="informes">
      <div className="informes-header">
        <h1>📄 Generación de Informes</h1>
        <p>Genere informes detallados en PDF sobre diferentes aspectos del negocio</p>
      </div>

      <div className="informes-container">
        <div className="informes-selector">
          <h2>Seleccione el tipo de informe</h2>
          
          <div className="tipos-informe-grid">
            {tiposInforme.map((tipo) => (
              <div
                key={tipo.id}
                className={`tipo-informe-card ${tipoInforme === tipo.id ? 'selected' : ''}`}
                onClick={() => {
                  setTipoInforme(tipo.id);
                  setError('');
                }}
              >
                <div className="tipo-informe-icon">{tipo.icono}</div>
                <h3>{tipo.nombre}</h3>
                <p>{tipo.descripcion}</p>
                {tipo.requiereFechas && (
                  <span className="requiere-fechas-badge">Requiere fechas</span>
                )}
              </div>
            ))}
          </div>

          {informeSeleccionado?.requiereFechas && (
            <div className="fechas-selector">
              <h3>Seleccione el rango de fechas</h3>
              <div className="fechas-inputs">
                <div className="fecha-input-group">
                  <label>Fecha Inicio</label>
                  <input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                  />
                </div>
                <div className="fecha-input-group">
                  <label>Fecha Fin</label>
                  <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <button
            className="btn-generar-informe"
            onClick={handleGenerar}
            disabled={loading || !tipoInforme}
          >
            {loading ? 'Generando...' : 'Generar Informe PDF'}
          </button>
        </div>

        <div className="informes-info">
          <div className="info-card">
            <h3>ℹ️ Información</h3>
            <ul>
              <li>Los informes se generan en formato PDF</li>
              <li>Los informes incluyen estadísticas y análisis detallados</li>
              <li>Los informes con fechas permiten filtrar por período</li>
              <li>Los PDFs se descargarán automáticamente</li>
            </ul>
          </div>

          {informeSeleccionado && (
            <div className="info-card">
              <h3>📋 Contenido del Informe</h3>
              <ul>
                {informeSeleccionado.id === 'inventario' && (
                  <>
                    <li>Estadísticas generales del inventario</li>
                    <li>Listado completo de productos</li>
                    <li>Productos agotados y con stock bajo</li>
                    <li>Productos vencidos y próximos a vencer</li>
                    <li>Análisis por categoría</li>
                  </>
                )}
                {informeSeleccionado.id === 'ventas' && (
                  <>
                    <li>Estadísticas de ventas</li>
                    <li>Detalle de todas las ventas</li>
                    <li>Rendimiento por vendedor</li>
                    <li>Análisis de ingresos</li>
                  </>
                )}
                {informeSeleccionado.id === 'proveedores' && (
                  <>
                    <li>Listado completo de proveedores</li>
                    <li>Información de contacto</li>
                    <li>Datos de antigüedad y última entrega</li>
                  </>
                )}
                {informeSeleccionado.id === 'compras' && (
                  <>
                    <li>Estadísticas de compras</li>
                    <li>Detalle de todas las compras</li>
                    <li>Análisis mensual de gastos</li>
                  </>
                )}
                {informeSeleccionado.id === 'rendimiento-proveedores' && (
                  <>
                    <li>Análisis de rendimiento por proveedor</li>
                    <li>Total de compras por proveedor</li>
                    <li>Información de contacto</li>
                    <li>Última compra registrada</li>
                  </>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Informes;

