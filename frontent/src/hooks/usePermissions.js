import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

// Mapeo de roles a permisos de acceso
const ROLE_PERMISSIONS = {
  ADMIN: {
    // Admin tiene acceso a todo
    dashboard: true,
    productos: true,
    ventas: true,
    inventario: true,
    contabilidad: true,
    clientes: true,
    empleados: true,
    proveedores: true,
    usuarios: true,
    informes: true,
  },
  VENDEDOR: {
    dashboard: true,
    productos: true,
    ventas: true,
    inventario: true,
    contabilidad: false,
    clientes: true,
    empleados: false,
    proveedores: false,
    usuarios: false,
    informes: false,
  },
  CONTADOR: {
    dashboard: true,
    productos: true,
    ventas: true,
    inventario: false,
    contabilidad: true,
    clientes: true,
    empleados: false,
    proveedores: false,
    usuarios: false,
    informes: true,
  },
  GERENTE: {
    dashboard: true,
    productos: true,
    ventas: true,
    inventario: true,
    contabilidad: true,
    clientes: true,
    empleados: true,
    proveedores: true,
    usuarios: false, // Los gerentes no pueden gestionar usuarios
    informes: true,
  },
};

export const usePermissions = () => {
  const { user } = useAuth();

  const permissions = useMemo(() => {
    if (!user || !user.roles || user.roles.length === 0) {
      return {
        dashboard: false,
        productos: false,
        ventas: false,
        inventario: false,
        contabilidad: false,
        clientes: false,
        empleados: false,
        proveedores: false,
        usuarios: false,
        informes: false,
      };
    }

    // Si el usuario es ADMIN, tiene todos los permisos
    if (user.roles.includes('ADMIN')) {
      return ROLE_PERMISSIONS.ADMIN;
    }

    // Combinar permisos de todos los roles del usuario
    const combinedPermissions = {
      dashboard: false,
      productos: false,
      ventas: false,
      inventario: false,
      contabilidad: false,
      clientes: false,
      empleados: false,
      proveedores: false,
      usuarios: false,
      informes: false,
    };

    user.roles.forEach((roleName) => {
      const rolePerms = ROLE_PERMISSIONS[roleName];
      if (rolePerms) {
        Object.keys(combinedPermissions).forEach((key) => {
          if (rolePerms[key]) {
            combinedPermissions[key] = true;
          }
        });
      }
    });

    return combinedPermissions;
  }, [user]);

  const hasPermission = (permission) => {
    return permissions[permission] || false;
  };

  const hasRole = (roleName) => {
    if (!user || !user.roles) return false;
    return user.roles.includes(roleName);
  };

  const isAdmin = () => {
    return hasRole('ADMIN');
  };

  return {
    permissions,
    hasPermission,
    hasRole,
    isAdmin,
  };
};

