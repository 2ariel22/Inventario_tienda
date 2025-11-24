import { useEffect, useState } from 'react';
import { contabilidadService } from '../services/api';
import PermissionWrapper from './PermissionWrapper';
import './Contabilidad.css';

const Contabilidad = () => {
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [tipoModal, setTipoModal] = useState('general'); // general, gasto, ingreso
  const [formData, setFormData] = useState({
    tipoMovimiento: 'GASTO',
    fecha: new Date().toISOString().split('T')[0],
    gastos: '',
    ingresos: '',
    descripcion: '',
  });

  useEffect(() => {
    loadRegistros();
  }, []);

  const loadRegistros = async () => {
    try {
      const data = await contabilidadService.getAll();
      setRegistros(data);
    } catch (error) {
      console.error('Error al cargar registros:', error);
      alert('Error al cargar registros contables');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let response;
      if (tipoModal === 'gasto') {
        response = await contabilidadService.createGasto({
          fecha: formData.fecha,
          gastos: parseFloat(formData.gastos),
          descripcion: formData.descripcion,
        });
      } else if (tipoModal === 'ingreso') {
        response = await contabilidadService.createIngreso({
          fecha: formData.fecha,
          ingresos: parseFloat(formData.ingresos),
          descripcion: formData.descripcion,
        });
      } else {
        response = await contabilidadService.create({
          tipoMovimiento: formData.tipoMovimiento,
          fecha: formData.fecha,
          gastos: parseFloat(formData.gastos) || 0,
          ingresos: parseFloat(formData.ingresos) || 0,
          descripcion: formData.descripcion,
        });
      }

      setShowModal(false);
      setFormData({
        tipoMovimiento: 'GASTO',
        fecha: new Date().toISOString().split('T')[0],
        gastos: '',
        ingresos: '',
        descripcion: '',
      });
      loadRegistros();
    } catch (error) {
      alert(error.response?.data?.message || 'Error al crear registro');
    }
  };

  const totalIngresos = registros
    .filter(r => r.tipoMovimiento === 'INGRESO')
    .reduce((sum, r) => sum + (r.ingresos || 0), 0);

  const totalGastos = registros
    .filter(r => r.tipoMovimiento === 'GASTO')
    .reduce((sum, r) => sum + (r.gastos || 0), 0);

  if (loading) {
    return <div className="loading">Cargando registros contables...</div>;
  }

  return (
    <div className="contabilidad">
      <div className="page-header">
        <h1>Gestión de Contabilidad</h1>
        <PermissionWrapper permission="contabilidad">
          <div className="header-actions">
            <button
              onClick={() => {
                setTipoModal('gasto');
                setShowModal(true);
              }}
              className="btn-gasto"
            >
              + Nuevo Gasto
            </button>
            <button
              onClick={() => {
                setTipoModal('ingreso');
                setShowModal(true);
              }}
              className="btn-ingreso"
            >
              + Nuevo Ingreso
            </button>
            <button
              onClick={() => {
                setTipoModal('general');
                setShowModal(true);
              }}
              className="btn-primary"
            >
              + Nuevo Registro
            </button>
          </div>
        </PermissionWrapper>
      </div>

      <div className="resumen-cards">
        <div className="resumen-card ingresos">
          <h3>Total Ingresos</h3>
          <p>${totalIngresos.toLocaleString()}</p>
        </div>
        <div className="resumen-card gastos">
          <h3>Total Gastos</h3>
          <p>${totalGastos.toLocaleString()}</p>
        </div>
        <div className="resumen-card balance">
          <h3>Balance</h3>
          <p>${(totalIngresos - totalGastos).toLocaleString()}</p>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tipo</th>
              <th>Fecha</th>
              <th>Ingresos</th>
              <th>Gastos</th>
              <th>Descripción</th>
            </tr>
          </thead>
          <tbody>
            {registros.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-state">
                  No hay registros contables
                </td>
              </tr>
            ) : (
              registros.map((registro) => (
                <tr key={registro.id}>
                  <td>{registro.id}</td>
                  <td>
                    <span className={`badge badge-${registro.tipoMovimiento?.toLowerCase()}`}>
                      {registro.tipoMovimiento}
                    </span>
                  </td>
                  <td>{registro.fecha}</td>
                  <td>${(registro.ingresos || 0).toLocaleString()}</td>
                  <td>${(registro.gastos || 0).toLocaleString()}</td>
                  <td>{registro.descripcion || 'Sin descripción'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>
              {tipoModal === 'gasto' && 'Nuevo Gasto'}
              {tipoModal === 'ingreso' && 'Nuevo Ingreso'}
              {tipoModal === 'general' && 'Nuevo Registro Contable'}
            </h2>
            <form onSubmit={handleSubmit}>
              {tipoModal === 'general' && (
                <div className="form-group">
                  <label>Tipo de Movimiento *</label>
                  <select
                    value={formData.tipoMovimiento}
                    onChange={(e) => setFormData({ ...formData, tipoMovimiento: e.target.value })}
                    required
                  >
                    <option value="GASTO">Gasto</option>
                    <option value="INGRESO">Ingreso</option>
                  </select>
                </div>
              )}
              <div className="form-group">
                <label>Fecha *</label>
                <input
                  type="date"
                  value={formData.fecha}
                  onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                  required
                />
              </div>
              {tipoModal !== 'gasto' && (
                <div className="form-group">
                  <label>Ingresos</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.ingresos}
                    onChange={(e) => setFormData({ ...formData, ingresos: e.target.value })}
                  />
                </div>
              )}
              {tipoModal !== 'ingreso' && (
                <div className="form-group">
                  <label>Gastos</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.gastos}
                    onChange={(e) => setFormData({ ...formData, gastos: e.target.value })}
                  />
                </div>
              )}
              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Crear Registro</button>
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

export default Contabilidad;

