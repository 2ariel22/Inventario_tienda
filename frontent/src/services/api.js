import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

// Crear instancia de axios con configuración base
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar el token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Servicios de Autenticación
export const authService = {
  login: async (user, password) => {
    const response = await api.post('/auth/login', { user, password });
    return response.data;
  },
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  logout: async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  validate: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No hay token disponible');
    }
    const response = await api.post(`/auth/validate?token=${token}`);
    return response.data;
  },
};

// Servicios de Productos
export const productoService = {
  getAll: async () => {
    const response = await api.get('/productos');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/productos/${id}`);
    return response.data;
  },
  create: async (producto) => {
    const response = await api.post('/productos', producto);
    return response.data;
  },
  update: async (id, producto) => {
    const response = await api.put(`/productos/${id}`, producto);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/productos/${id}`);
  },
};

// Servicios de Ventas
export const ventaService = {
  getAll: async () => {
    const response = await api.get('/ventas');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/ventas/${id}`);
    return response.data;
  },
  create: async (venta) => {
    const response = await api.post('/ventas', venta);
    return response.data;
  },
  update: async (id, venta) => {
    const response = await api.put(`/ventas/${id}`, venta);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/ventas/${id}`);
  },
};

// Servicios de Inventario
export const inventarioService = {
  getAll: async () => {
    const response = await api.get('/inventario');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/inventario/${id}`);
    return response.data;
  },
  getByResponsable: async (responsableId) => {
    const response = await api.get(`/inventario/responsable/${responsableId}`);
    return response.data;
  },
  create: async (inventario) => {
    const response = await api.post('/inventario', inventario);
    return response.data;
  },
  agregarProducto: async (id, productoId) => {
    const response = await api.patch(`/inventario/${id}/agregar-producto?productoId=${productoId}`);
    return response.data;
  },
  removerProducto: async (id, productoId) => {
    const response = await api.patch(`/inventario/${id}/remover-producto?productoId=${productoId}`);
    return response.data;
  },
};

// Servicios de Contabilidad
export const contabilidadService = {
  getAll: async () => {
    const response = await api.get('/contabilidad');
    return response.data;
  },
  create: async (registro) => {
    const response = await api.post('/contabilidad', registro);
    return response.data;
  },
  createGasto: async (gasto) => {
    const response = await api.post('/contabilidad/gasto', gasto);
    return response.data;
  },
  createIngreso: async (ingreso) => {
    const response = await api.post('/contabilidad/ingreso', ingreso);
    return response.data;
  },
  getByTipo: async (tipo) => {
    const response = await api.get(`/contabilidad/tipo/${tipo}`);
    return response.data;
  },
  getByFechas: async (fechaInicio, fechaFin) => {
    const response = await api.get(`/contabilidad/fechas?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`);
    return response.data;
  },
};

// Servicios de Usuarios
export const usuarioService = {
  getAll: async () => {
    const response = await api.get('/usuarios');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },
  create: async (usuario) => {
    // Debug: verificar qué se recibe en el servicio
    console.log('usuarioService.create - recibido:', { 
      ...usuario, 
      password: usuario.password ? '***' : 'VACÍO',
      passwordLength: usuario.password?.length || 0 
    });
    
    // Asegurar que el password se incluya en la petición
    const usuarioData = {
      ...usuario,
      password: usuario.password || '', // Asegurar que password no sea undefined
    };
    
    console.log('usuarioService.create - enviando:', { 
      ...usuarioData, 
      password: usuarioData.password ? '***' : 'VACÍO',
      passwordLength: usuarioData.password?.length || 0 
    });
    
    // Verificar que el password esté presente antes de enviar
    if (!usuarioData.password || usuarioData.password.trim() === '') {
      console.error('ERROR CRÍTICO: Password está vacío en el servicio antes de enviar al backend');
      throw new Error('La contraseña es requerida');
    }
    
    const response = await api.post('/usuarios', usuarioData);
    return response.data;
  },
  update: async (id, usuario) => {
    const response = await api.put(`/usuarios/${id}`, usuario);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/usuarios/${id}`);
  },
};

// Servicios de Empleados
export const empleadoService = {
  getAll: async () => {
    const response = await api.get('/empleados');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/empleados/${id}`);
    return response.data;
  },
  create: async (empleado) => {
    const response = await api.post('/empleados', empleado);
    return response.data;
  },
  update: async (id, empleado) => {
    const response = await api.put(`/empleados/${id}`, empleado);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/empleados/${id}`);
  },
};

// Servicios de Clientes
export const clienteService = {
  getAll: async () => {
    const response = await api.get('/clientes');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
  },
  create: async (cliente) => {
    const response = await api.post('/clientes', cliente);
    return response.data;
  },
  update: async (id, cliente) => {
    const response = await api.put(`/clientes/${id}`, cliente);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/clientes/${id}`);
  },
};

// Servicios de Proveedores
export const proveedorService = {
  getAll: async () => {
    const response = await api.get('/proveedores');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/proveedores/${id}`);
    return response.data;
  },
  create: async (proveedor) => {
    const response = await api.post('/proveedores', proveedor);
    return response.data;
  },
  update: async (id, proveedor) => {
    const response = await api.put(`/proveedores/${id}`, proveedor);
    return response.data;
  },
  delete: async (id) => {
    await api.delete(`/proveedores/${id}`);
  },
};

// Servicios de Roles
export const rolService = {
  getAll: async () => {
    const response = await api.get('/roles');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/roles/${id}`);
    return response.data;
  },
};

export default api;

