import { usePermissions } from '../hooks/usePermissions';

/**
 * Componente que envuelve elementos y los muestra solo si el usuario tiene el permiso requerido
 */
const PermissionWrapper = ({ permission, children, fallback = null }) => {
  const { hasPermission } = usePermissions();

  if (!hasPermission(permission)) {
    return fallback;
  }

  return children;
};

export default PermissionWrapper;

