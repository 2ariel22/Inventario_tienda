import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { hasPermission } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>📦 Inventario</h2>
          {user && (
            <div className="user-info">
              <p><strong>{user.user}</strong></p>
              <p className="user-email">{user.email}</p>
              {user.roles && user.roles.length > 0 && (
                <p className="user-roles">
                  {user.roles.join(', ')}
                </p>
              )}
            </div>
          )}
        </div>
        <ul className="nav-menu">
          {hasPermission('dashboard') && (
            <li>
              <Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''}>
                🏠 Dashboard
              </Link>
            </li>
          )}
          {hasPermission('productos') && (
            <li>
              <Link to="/productos" className={isActive('/productos') ? 'active' : ''}>
                📦 Productos
              </Link>
            </li>
          )}
          {hasPermission('ventas') && (
            <li>
              <Link to="/ventas" className={isActive('/ventas') ? 'active' : ''}>
                💰 Ventas
              </Link>
            </li>
          )}
          {hasPermission('inventario') && (
            <li>
              <Link to="/inventario" className={isActive('/inventario') ? 'active' : ''}>
                📋 Inventario
              </Link>
            </li>
          )}
          {hasPermission('contabilidad') && (
            <li>
              <Link to="/contabilidad" className={isActive('/contabilidad') ? 'active' : ''}>
                💵 Contabilidad
              </Link>
            </li>
          )}
          {hasPermission('clientes') && (
            <li>
              <Link to="/clientes" className={isActive('/clientes') ? 'active' : ''}>
                👥 Clientes
              </Link>
            </li>
          )}
          {hasPermission('empleados') && (
            <li>
              <Link to="/empleados" className={isActive('/empleados') ? 'active' : ''}>
                👨‍💼 Empleados
              </Link>
            </li>
          )}
          {hasPermission('proveedores') && (
            <li>
              <Link to="/proveedores" className={isActive('/proveedores') ? 'active' : ''}>
                🏢 Proveedores
              </Link>
            </li>
          )}
          {hasPermission('usuarios') && (
            <li>
              <Link to="/usuarios" className={isActive('/usuarios') ? 'active' : ''}>
                👤 Usuarios
              </Link>
            </li>
          )}
          {hasPermission('informes') && (
            <li>
              <Link to="/informes" className={isActive('/informes') ? 'active' : ''}>
                📄 Informes
              </Link>
            </li>
          )}
        </ul>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn-logout">
            🚪 Cerrar Sesión
          </button>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;

