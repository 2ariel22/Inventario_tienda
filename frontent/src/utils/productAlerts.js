/**
 * Utilidades para calcular alertas de productos
 */

/**
 * Calcula los días hasta una fecha
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {number} - Días hasta la fecha (negativo si ya pasó)
 */
export const calcularDiasHastaFecha = (fecha) => {
  if (!fecha) return null;
  
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  
  const fechaVencimiento = new Date(fecha);
  fechaVencimiento.setHours(0, 0, 0, 0);
  
  const diferencia = fechaVencimiento - hoy;
  return Math.ceil(diferencia / (1000 * 60 * 60 * 24));
};

/**
 * Obtiene productos agotados (stock = 0)
 * @param {Array} productos - Lista de productos
 * @returns {Array} - Productos agotados
 */
export const getProductosAgotados = (productos) => {
  return productos.filter(producto => producto.stock === 0 || producto.stock === null);
};

/**
 * Obtiene productos con stock bajo (stock <= 5)
 * @param {Array} productos - Lista de productos
 * @param {number} umbralStock - Umbral de stock bajo (default: 5)
 * @returns {Array} - Productos con stock bajo
 */
export const getProductosStockBajo = (productos, umbralStock = 5) => {
  return productos.filter(
    producto => 
      producto.stock > 0 && 
      producto.stock <= umbralStock &&
      producto.stock !== null
  );
};

/**
 * Obtiene productos vencidos
 * @param {Array} productos - Lista de productos
 * @returns {Array} - Productos vencidos con información de días vencidos
 */
export const getProductosVencidos = (productos) => {
  return productos
    .map(producto => {
      const fechaVencimiento = producto.fechaVencimiento || producto.fechaExpiracion;
      if (!fechaVencimiento) return null;
      
      const diasVencidos = calcularDiasHastaFecha(fechaVencimiento);
      if (diasVencidos < 0) {
        return {
          ...producto,
          diasVencidos: Math.abs(diasVencidos),
          tipoAlerta: 'vencido'
        };
      }
      return null;
    })
    .filter(producto => producto !== null);
};

/**
 * Obtiene productos próximos a vencer (en los próximos 30 días)
 * @param {Array} productos - Lista de productos
 * @param {number} diasAdvertencia - Días de advertencia (default: 30)
 * @returns {Array} - Productos próximos a vencer con información de días restantes
 */
export const getProductosProximosAVencer = (productos, diasAdvertencia = 30) => {
  return productos
    .map(producto => {
      const fechaVencimiento = producto.fechaVencimiento || producto.fechaExpiracion;
      if (!fechaVencimiento) return null;
      
      const diasRestantes = calcularDiasHastaFecha(fechaVencimiento);
      if (diasRestantes >= 0 && diasRestantes <= diasAdvertencia) {
        return {
          ...producto,
          diasRestantes,
          tipoAlerta: diasRestantes <= 7 ? 'critico' : 'advertencia'
        };
      }
      return null;
    })
    .filter(producto => producto !== null);
};

/**
 * Obtiene todas las alertas de productos
 * @param {Array} productos - Lista de productos
 * @returns {Object} - Objeto con todas las alertas categorizadas
 */
export const getAllAlertas = (productos) => {
  const agotados = getProductosAgotados(productos);
  const stockBajo = getProductosStockBajo(productos);
  const vencidos = getProductosVencidos(productos);
  const proximosAVencer = getProductosProximosAVencer(productos);
  
  return {
    agotados,
    stockBajo,
    vencidos,
    proximosAVencer,
    total: agotados.length + stockBajo.length + vencidos.length + proximosAVencer.length
  };
};

/**
 * Obtiene el tipo de alerta para un producto individual
 * @param {Object} producto - Producto a evaluar
 * @returns {string|null} - Tipo de alerta: 'agotado', 'stock-bajo', 'vencido', 'proximo-vencer', null
 */
export const getTipoAlertaProducto = (producto) => {
  // Producto agotado
  if (producto.stock === 0 || producto.stock === null) {
    return 'agotado';
  }
  
  // Stock bajo
  if (producto.stock > 0 && producto.stock <= 5) {
    return 'stock-bajo';
  }
  
  // Verificar fechas de vencimiento
  const fechaVencimiento = producto.fechaVencimiento || producto.fechaExpiracion;
  if (fechaVencimiento) {
    const diasRestantes = calcularDiasHastaFecha(fechaVencimiento);
    
    // Vencido
    if (diasRestantes < 0) {
      return 'vencido';
    }
    
    // Próximo a vencer (7 días o menos = crítico, 30 días o menos = advertencia)
    if (diasRestantes <= 7) {
      return 'proximo-vencer-critico';
    }
    if (diasRestantes <= 30) {
      return 'proximo-vencer';
    }
  }
  
  return null;
};

/**
 * Obtiene el mensaje de alerta para un producto
 * @param {Object} producto - Producto a evaluar
 * @returns {string|null} - Mensaje de alerta
 */
export const getMensajeAlerta = (producto) => {
  const tipo = getTipoAlertaProducto(producto);
  
  switch (tipo) {
    case 'agotado':
      return 'Producto agotado';
    case 'stock-bajo':
      return `Stock bajo (${producto.stock} unidades)`;
    case 'vencido': {
      const fechaVencimiento = producto.fechaVencimiento || producto.fechaExpiracion;
      const diasVencidos = Math.abs(calcularDiasHastaFecha(fechaVencimiento));
      return `Vencido hace ${diasVencidos} día${diasVencidos > 1 ? 's' : ''}`;
    }
    case 'proximo-vencer-critico': {
      const fechaVencimiento = producto.fechaVencimiento || producto.fechaExpiracion;
      const diasRestantes = calcularDiasHastaFecha(fechaVencimiento);
      return `Vence en ${diasRestantes} día${diasRestantes > 1 ? 's' : ''} (CRÍTICO)`;
    }
    case 'proximo-vencer': {
      const fechaVencimiento = producto.fechaVencimiento || producto.fechaExpiracion;
      const diasRestantes = calcularDiasHastaFecha(fechaVencimiento);
      return `Vence en ${diasRestantes} día${diasRestantes > 1 ? 's' : ''}`;
    }
    default:
      return null;
  }
};

