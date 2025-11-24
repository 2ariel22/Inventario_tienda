import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({ user: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.user, formData.password);
      navigate('/dashboard');
    } catch (err) {
      console.error('Error de login:', err);
      if (err.response) {
        // Error de respuesta del servidor
        if (err.response.status === 401) {
          setError('Credenciales incorrectas. Verifica tu usuario y contraseña.');
        } else if (err.response.status === 500) {
          setError('Error del servidor. Por favor intenta más tarde.');
        } else {
          setError(err.response.data?.message || 'Error al iniciar sesión');
        }
      } else if (err.request) {
        // Error de red (no se recibió respuesta)
        setError('No se pudo conectar con el servidor. Verifica que la API esté corriendo en http://localhost:8080');
      } else {
        // Otro tipo de error
        setError('Error al iniciar sesión. Por favor intenta nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Sistema de Inventario</h1>
        <h2>Iniciar Sesión</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Usuario</label>
            <input
              type="text"
              value={formData.user}
              onChange={(e) => setFormData({ ...formData, user: e.target.value })}
              required
              placeholder="Ingrese su usuario"
            />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              placeholder="Ingrese su contraseña"
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
        <p className="register-link">
          ¿No tienes cuenta? <a href="/register">Regístrate aquí</a>
        </p>
      </div>
    </div>
  );
};

export default Login;

