# Sistema de Inventario - Frontend

Aplicación web desarrollada con React y Vite para gestionar el sistema de inventario.

## 🚀 Características

- ✅ Autenticación con JWT (Login/Registro)
- ✅ Dashboard con estadísticas generales
- ✅ Gestión de Productos (CRUD completo)
- ✅ Gestión de Ventas
- ✅ Gestión de Inventario
- ✅ Gestión de Contabilidad (Ingresos y Gastos)
- ✅ Gestión de Clientes
- ✅ Gestión de Empleados
- ✅ Gestión de Proveedores
- ✅ Gestión de Usuarios y Roles
- ✅ Interfaz moderna y responsive

## 📋 Prerrequisitos

- Node.js 16+ y npm
- La API backend debe estar corriendo en `http://localhost:8080`

## 🛠️ Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar el servidor de desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173` (o el puerto que Vite asigne)

## 📦 Dependencias

- **react**: ^19.2.0
- **react-dom**: ^19.2.0
- **react-router-dom**: Para navegación
- **axios**: Para peticiones HTTP a la API

## 🔐 Credenciales por Defecto

Según la documentación de la API:
- Usuario: `admin`
- Contraseña: `admin123`

## 📁 Estructura del Proyecto

```
src/
├── components/          # Componentes React
│   ├── Login.jsx       # Página de inicio de sesión
│   ├── Register.jsx    # Página de registro
│   ├── Layout.jsx      # Layout principal con navegación
│   ├── Dashboard.jsx   # Dashboard principal
│   ├── Productos.jsx   # Gestión de productos
│   ├── Ventas.jsx      # Gestión de ventas
│   ├── Inventario.jsx  # Gestión de inventario
│   ├── Contabilidad.jsx # Gestión contable
│   ├── Clientes.jsx    # Gestión de clientes
│   ├── Empleados.jsx   # Gestión de empleados
│   ├── Proveedores.jsx # Gestión de proveedores
│   └── Usuarios.jsx    # Gestión de usuarios
├── context/
│   └── AuthContext.jsx  # Contexto de autenticación
├── services/
│   └── api.js          # Servicios para comunicarse con la API
├── App.jsx             # Componente principal con rutas
└── main.jsx            # Punto de entrada
```

## 🔧 Configuración

La URL base de la API está configurada en `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

Si tu API corre en otro puerto o dominio, modifica esta constante.

## 📝 Uso

1. **Iniciar sesión**: Usa las credenciales de administrador o crea una nueva cuenta
2. **Navegar**: Usa el menú lateral para acceder a las diferentes secciones
3. **Gestionar datos**: Cada sección permite crear, editar y eliminar registros
4. **Cerrar sesión**: Usa el botón "Cerrar Sesión" en el menú lateral

## 🎨 Características de la UI

- Diseño moderno con gradientes y sombras
- Responsive design para diferentes tamaños de pantalla
- Modales para formularios de creación/edición
- Tablas con información organizada
- Indicadores visuales de estado (badges)
- Feedback visual en acciones (hover, focus)

## 🐛 Solución de Problemas

### Error de CORS
Si encuentras errores de CORS, asegúrate de que la API tenga configurado CORS correctamente.

### Error 401 (No autorizado)
- Verifica que el token JWT esté guardado en localStorage
- Asegúrate de haber iniciado sesión correctamente
- El token puede haber expirado, intenta iniciar sesión nuevamente

### La API no responde
- Verifica que la API esté corriendo en `http://localhost:8080`
- Revisa la consola del navegador para ver los errores específicos

## 📄 Scripts Disponibles

- `npm run dev`: Inicia el servidor de desarrollo
- `npm run build`: Construye la aplicación para producción
- `npm run preview`: Previsualiza la build de producción
- `npm run lint`: Ejecuta el linter

## 🔒 Seguridad

- Los tokens JWT se almacenan en localStorage
- Las rutas protegidas requieren autenticación
- Las peticiones incluyen automáticamente el token de autorización
- El token se valida al iniciar la aplicación
