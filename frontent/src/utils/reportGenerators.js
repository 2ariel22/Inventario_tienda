import {
  createPDF,
  addTable,
  addSectionTitle,
  addStats,
  savePDF,
  formatCurrency,
  formatDate,
  addChartToPDF,
} from './pdfGenerator';
import {
  generateBarChart,
  generatePieChart,
  generateLineChart,
} from './chartGenerator';
import {
  productoService,
  ventaService,
  inventarioService,
  proveedorService,
  contabilidadService,
  empleadoService,
} from '../services/api';
import { getAllAlertas } from './productAlerts';

/**
 * Generadores de informes específicos
 */

/**
 * Genera informe de Inventario
 */
export const generateInventarioReport = async () => {
  try {
    const [productos, inventarios] = await Promise.all([
      productoService.getAll(),
      inventarioService.getAll(),
    ]);

    const alertas = getAllAlertas(productos);
    const doc = createPDF('Informe de Inventario', 'Análisis completo del inventario de productos');

    // Estadísticas
    const stats = [
      { label: 'Total Productos', value: productos.length },
      { label: 'Productos Agotados', value: alertas.agotados.length },
      { label: 'Stock Bajo', value: alertas.stockBajo.length },
      { label: 'Productos Vencidos', value: alertas.vencidos.length },
      { label: 'Próximos a Vencer', value: alertas.proximosAVencer.length },
      {
        label: 'Valor Total Inventario',
        value: formatCurrency(
          productos.reduce((sum, p) => sum + (p.precio || 0) * (p.stock || 0), 0)
        ),
      },
    ];

    let y = addStats(doc, stats, 55);

    // Tabla de productos
    y = addSectionTitle(doc, 'Listado de Productos', y);
    const productosTable = productos.map((p) => [
      String(p.id || ''),
      String(p.nombre || 'N/A'),
      String(p.categoria || 'N/A'),
      String(p.stock || 0),
      formatCurrency(p.precio || 0),
      formatDate(p.fechaExpiracion || p.fechaVencimiento),
      formatCurrency((p.precio || 0) * (p.stock || 0)),
    ]);

    y = addTable(
      doc,
      [['ID', 'Nombre', 'Categoría', 'Stock', 'Precio', 'Fecha Venc.', 'Valor Total']],
      productosTable,
      { startY: y }
    );

    // Productos agotados
    if (alertas.agotados.length > 0) {
      y = addSectionTitle(doc, 'Productos Agotados', y);
      const agotadosTable = alertas.agotados.map((p) => [
        String(p.id || ''),
        String(p.nombre || 'N/A'),
        String(p.categoria || 'N/A'),
        '0',
        formatCurrency(p.precio || 0),
      ]);
      y = addTable(
        doc,
        [['ID', 'Nombre', 'Categoría', 'Stock', 'Precio']],
        agotadosTable,
        { startY: y, headStyles: { fillColor: [255, 71, 87] } }
      );
    }

    // Productos con stock bajo
    if (alertas.stockBajo.length > 0) {
      y = addSectionTitle(doc, 'Productos con Stock Bajo', y);
      const stockBajoTable = alertas.stockBajo.map((p) => [
        String(p.id || ''),
        String(p.nombre || 'N/A'),
        String(p.categoria || 'N/A'),
        String(p.stock || 0),
        formatCurrency(p.precio || 0),
      ]);
      y = addTable(
        doc,
        [['ID', 'Nombre', 'Categoría', 'Stock', 'Precio']],
        stockBajoTable,
        { startY: y, headStyles: { fillColor: [255, 165, 2] } }
      );
    }

    // Productos vencidos
    if (alertas.vencidos.length > 0) {
      y = addSectionTitle(doc, 'Productos Vencidos', y);
      const vencidosTable = alertas.vencidos.map((p) => [
        String(p.id || ''),
        String(p.nombre || 'N/A'),
        formatDate(p.fechaVencimiento || p.fechaExpiracion),
        `${p.diasVencidos || 0} días`,
        formatCurrency(p.precio || 0),
      ]);
      y = addTable(
        doc,
        [['ID', 'Nombre', 'Fecha Vencimiento', 'Días Vencidos', 'Precio']],
        vencidosTable,
        { startY: y, headStyles: { fillColor: [192, 57, 43] } }
      );
    }

    // Análisis por categoría
    y = addSectionTitle(doc, 'Análisis por Categoría', y);
    const categorias = {};
    productos.forEach((p) => {
      const cat = p.categoria || 'Sin categoría';
      if (!categorias[cat]) {
        categorias[cat] = { total: 0, stock: 0, valor: 0 };
      }
      categorias[cat].total++;
      categorias[cat].stock += p.stock || 0;
      categorias[cat].valor += (p.precio || 0) * (p.stock || 0);
    });

    const categoriaTable = Object.entries(categorias).map(([cat, data]) => [
      String(cat || 'N/A'),
      String(data.total || 0),
      String(data.stock || 0),
      formatCurrency(data.valor || 0),
    ]);

    y = addTable(
      doc,
      [['Categoría', 'Productos', 'Stock Total', 'Valor Total']],
      categoriaTable,
      { startY: y }
    );

    // Gráfica de productos por categoría
    if (Object.keys(categorias).length > 0) {
      const categoriaLabels = Object.keys(categorias).filter(cat => cat != null && cat !== '');
      const categoriaValues = Object.values(categorias)
        .map((c) => c?.total || 0)
        .filter(val => val != null && !isNaN(val));

      if (categoriaLabels.length > 0 && categoriaValues.length > 0 && 
          categoriaLabels.length === categoriaValues.length &&
          categoriaValues.some(val => val > 0)) {
        y = addSectionTitle(doc, 'Distribución de Productos por Categoría', y);
        const chartData = {
          labels: categoriaLabels,
          datasets: [
            {
              label: 'Cantidad de Productos',
              data: categoriaValues,
              backgroundColor: [
                'rgba(102, 126, 234, 0.8)',
                'rgba(118, 75, 162, 0.8)',
                'rgba(255, 99, 132, 0.8)',
                'rgba(54, 162, 235, 0.8)',
                'rgba(255, 206, 86, 0.8)',
                'rgba(75, 192, 192, 0.8)',
                'rgba(153, 102, 255, 0.8)',
                'rgba(255, 159, 64, 0.8)',
              ].slice(0, categoriaLabels.length),
            },
          ],
        };
        try {
          const chartImage = await generatePieChart(chartData, 'Productos por Categoría', 600, 600);
          y = addChartToPDF(doc, chartImage, y, 130, 130);
        } catch (error) {
          console.error('Error al generar gráfica de categorías:', error);
          // Continuar sin la gráfica si hay error
        }
      }
    }

    savePDF(doc, `Informe_Inventario_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error al generar informe de inventario:', error);
    throw error;
  }
};

/**
 * Genera informe de Ventas
 */
export const generateVentasReport = async (fechaInicio = null, fechaFin = null) => {
  try {
    const ventas = await ventaService.getAll();
    
    // Filtrar por fechas si se proporcionan
    let ventasFiltradas = ventas;
    if (fechaInicio && fechaFin) {
      ventasFiltradas = ventas.filter((v) => {
        const fechaVenta = new Date(v.fecha);
        return fechaVenta >= new Date(fechaInicio) && fechaVenta <= new Date(fechaFin);
      });
    }

    const doc = createPDF(
      'Informe de Ventas',
      fechaInicio && fechaFin
        ? `Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`
        : 'Todas las ventas registradas'
    );

    // Estadísticas
    const totalVentas = ventasFiltradas.length;
    const ventasCompletadas = ventasFiltradas.filter((v) => v.estado === 'COMPLETADA').length;
    const ventasPendientes = ventasFiltradas.filter((v) => v.estado === 'PENDIENTE').length;
    const ventasCanceladas = ventasFiltradas.filter((v) => v.estado === 'CANCELADA').length;
    const totalIngresos = ventasFiltradas
      .filter((v) => v.estado === 'COMPLETADA')
      .reduce((sum, v) => sum + parseFloat(v.valorVenta || 0), 0);
    const promedioVenta = totalVentas > 0 ? totalIngresos / ventasCompletadas : 0;

    const stats = [
      { label: 'Total Ventas', value: totalVentas },
      { label: 'Ventas Completadas', value: ventasCompletadas },
      { label: 'Ventas Pendientes', value: ventasPendientes },
      { label: 'Ventas Canceladas', value: ventasCanceladas },
      { label: 'Total Ingresos', value: formatCurrency(totalIngresos) },
      { label: 'Promedio por Venta', value: formatCurrency(promedioVenta) },
    ];

    let y = addStats(doc, stats, 55);

    // Tabla de ventas
    y = addSectionTitle(doc, 'Detalle de Ventas', y);
    const ventasTable = ventasFiltradas.map((v) => [
      String(v.id || ''),
      formatDate(v.fecha),
      String(v.cliente?.nombre || 'N/A'),
      String(v.vendedor?.nombre || 'N/A'),
      formatCurrency(v.valorVenta || 0),
      String(v.estado || 'N/A'),
      String(v.descripcion || '-'),
    ]);

    y = addTable(
      doc,
      [['ID', 'Fecha', 'Cliente', 'Vendedor', 'Valor', 'Estado', 'Descripción']],
      ventasTable,
      { startY: y }
    );

    // Análisis por vendedor
    y = addSectionTitle(doc, 'Rendimiento por Vendedor', y);
    const vendedores = {};
    ventasFiltradas
      .filter((v) => v.estado === 'COMPLETADA')
      .forEach((v) => {
        const nombre = v.vendedor?.nombre || 'Sin vendedor';
        if (!vendedores[nombre]) {
          vendedores[nombre] = { ventas: 0, total: 0 };
        }
        vendedores[nombre].ventas++;
        vendedores[nombre].total += parseFloat(v.valorVenta || 0);
      });

    const vendedoresTable = Object.entries(vendedores).map(([nombre, data]) => [
      String(nombre || 'N/A'),
      String(data.ventas || 0),
      formatCurrency(data.total || 0),
      formatCurrency(data.ventas > 0 ? (data.total || 0) / data.ventas : 0),
    ]);

    y = addTable(
      doc,
      [['Vendedor', 'Ventas', 'Total Vendido', 'Promedio']],
      vendedoresTable,
      { startY: y }
    );

    // Gráfica de ventas por vendedor
    if (Object.keys(vendedores).length > 0) {
      const vendedorLabels = Object.keys(vendedores).filter(v => v != null && v !== '');
      const vendedorValues = Object.values(vendedores)
        .map((v) => parseFloat(v?.total || 0))
        .filter(val => !isNaN(val) && val >= 0);

      if (vendedorLabels.length > 0 && vendedorValues.length > 0 && 
          vendedorLabels.length === vendedorValues.length &&
          vendedorValues.some(val => val > 0)) {
        y = addSectionTitle(doc, 'Gráfica de Ventas por Vendedor', y);
        const chartData = {
          labels: vendedorLabels,
          datasets: [
            {
              label: 'Total Vendido',
              data: vendedorValues,
              backgroundColor: 'rgba(102, 126, 234, 0.8)',
            },
          ],
        };
        try {
          const chartImage = await generateBarChart(chartData, 'Ventas por Vendedor', 800, 500);
          y = addChartToPDF(doc, chartImage, y, 140, 90);
        } catch (error) {
          console.error('Error al generar gráfica de vendedores:', error);
        }
      }
    }

    // Gráfica de ventas por mes
    if (ventasFiltradas.length > 0) {
      y = addSectionTitle(doc, 'Tendencia de Ventas por Mes', y);
      const ventasPorMes = {};
      ventasFiltradas
        .filter((v) => v.estado === 'COMPLETADA')
        .forEach((v) => {
          const fecha = new Date(v.fecha);
          const mes = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'short' });
          if (!ventasPorMes[mes]) {
            ventasPorMes[mes] = 0;
          }
          ventasPorMes[mes] += parseFloat(v.valorVenta || 0);
        });

      if (Object.keys(ventasPorMes).length > 0) {
        const mesLabels = Object.keys(ventasPorMes).filter(mes => mes != null && mes !== '');
        const mesValues = Object.values(ventasPorMes)
          .map(val => parseFloat(val || 0))
          .filter(val => !isNaN(val) && val >= 0);

        if (mesLabels.length > 0 && mesValues.length > 0 && 
            mesLabels.length === mesValues.length &&
            mesValues.some(val => val > 0)) {
          const chartData = {
            labels: mesLabels,
            datasets: [
              {
                label: 'Ventas',
                data: mesValues,
                borderColor: 'rgba(102, 126, 234, 1)',
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                tension: 0.4,
              },
            ],
          };
          try {
            const chartImage = await generateLineChart(chartData, 'Ventas Mensuales', 800, 500);
            y = addChartToPDF(doc, chartImage, y, 140, 90);
          } catch (error) {
            console.error('Error al generar gráfica de ventas mensuales:', error);
          }
        }
      }
    }

    savePDF(doc, `Informe_Ventas_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error al generar informe de ventas:', error);
    throw error;
  }
};

/**
 * Genera informe de Proveedores
 */
export const generateProveedoresReport = async () => {
  try {
    const proveedores = await proveedorService.getAll();

    const doc = createPDF('Informe de Proveedores', 'Listado completo de proveedores');

    // Estadísticas
    const stats = [
      { label: 'Total Proveedores', value: proveedores.length },
      {
        label: 'Con NIT',
        value: proveedores.filter((p) => p.nit).length,
      },
      {
        label: 'Con Email',
        value: proveedores.filter((p) => p.correo).length,
      },
    ];

    let y = addStats(doc, stats, 55);

    // Tabla de proveedores
    y = addSectionTitle(doc, 'Listado de Proveedores', y);
    const proveedoresTable = proveedores.map((p) => [
      String(p.id || ''),
      String(p.nombre || 'N/A'),
      String(p.ubicacion || 'N/A'),
      String(p.nit || 'N/A'),
      String(p.telefono || 'N/A'),
      String(p.correo || 'N/A'),
      formatDate(p.antiguedad),
      formatDate(p.ultimaEntrega),
    ]);

    addTable(
      doc,
      [
        [
          'ID',
          'Nombre',
          'Ubicación',
          'NIT',
          'Teléfono',
          'Email',
          'Antigüedad',
          'Última Entrega',
        ],
      ],
      proveedoresTable,
      { startY: y }
    );

    savePDF(doc, `Informe_Proveedores_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error al generar informe de proveedores:', error);
    throw error;
  }
};

/**
 * Genera informe de Compras (Gastos de contabilidad)
 */
export const generateComprasReport = async (fechaInicio = null, fechaFin = null) => {
  try {
    let compras;
    if (fechaInicio && fechaFin) {
      compras = await contabilidadService.getByFechas(fechaInicio, fechaFin);
    } else {
      compras = await contabilidadService.getAll();
    }

    // Filtrar solo gastos (compras)
    const gastos = compras.filter((c) => c.tipoMovimiento === 'GASTO');

    const doc = createPDF(
      'Informe de Compras',
      fechaInicio && fechaFin
        ? `Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`
        : 'Todas las compras registradas'
    );

    // Estadísticas
    const totalCompras = gastos.length;
    const totalGastos = gastos.reduce((sum, g) => sum + parseFloat(g.gastos || 0), 0);
    const promedioCompra = totalCompras > 0 ? totalGastos / totalCompras : 0;

    const stats = [
      { label: 'Total Compras', value: totalCompras },
      { label: 'Total Gastado', value: formatCurrency(totalGastos) },
      { label: 'Promedio por Compra', value: formatCurrency(promedioCompra) },
    ];

    let y = addStats(doc, stats, 55);

    // Tabla de compras
    y = addSectionTitle(doc, 'Detalle de Compras', y);
    const comprasTable = gastos.map((c) => [
      String(c.id || ''),
      formatDate(c.fecha),
      formatCurrency(c.gastos || 0),
      String(c.descripcion || '-'),
    ]);

    y = addTable(
      doc,
      [['ID', 'Fecha', 'Monto', 'Descripción']],
      comprasTable,
      { startY: y }
    );

    // Análisis mensual
    y = addSectionTitle(doc, 'Análisis Mensual', y);
    const mensual = {};
    gastos.forEach((g) => {
      const fecha = new Date(g.fecha);
      const mes = fecha.toLocaleDateString('es-ES', { year: 'numeric', month: 'long' });
      if (!mensual[mes]) {
        mensual[mes] = { compras: 0, total: 0 };
      }
      mensual[mes].compras++;
      mensual[mes].total += parseFloat(g.gastos || 0);
    });

    const mensualTable = Object.entries(mensual).map(([mes, data]) => [
      String(mes || 'N/A'),
      String(data.compras || 0),
      formatCurrency(data.total || 0),
      formatCurrency(data.compras > 0 ? (data.total || 0) / data.compras : 0),
    ]);

    y = addTable(
      doc,
      [['Mes', 'Compras', 'Total', 'Promedio']],
      mensualTable,
      { startY: y }
    );

    // Gráfica de compras por mes
    if (Object.keys(mensual).length > 0) {
      const mesLabels = Object.keys(mensual).filter(mes => mes != null && mes !== '');
      const mesValues = Object.values(mensual)
        .map((m) => parseFloat(m?.total || 0))
        .filter(val => !isNaN(val) && val >= 0);

      if (mesLabels.length > 0 && mesValues.length > 0 && 
          mesLabels.length === mesValues.length &&
          mesValues.some(val => val > 0)) {
        y = addSectionTitle(doc, 'Tendencia de Compras por Mes', y);
        const chartData = {
          labels: mesLabels,
          datasets: [
            {
              label: 'Total de Compras',
              data: mesValues,
              borderColor: 'rgba(255, 99, 132, 1)',
              backgroundColor: 'rgba(255, 99, 132, 0.2)',
              tension: 0.4,
            },
          ],
        };
        try {
          const chartImage = await generateLineChart(chartData, 'Compras Mensuales', 800, 500);
          y = addChartToPDF(doc, chartImage, y, 140, 90);
        } catch (error) {
          console.error('Error al generar gráfica de compras mensuales:', error);
        }
      }
    }

    savePDF(doc, `Informe_Compras_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error al generar informe de compras:', error);
    throw error;
  }
};

/**
 * Genera informe de Rendimiento de Proveedores
 */
export const generateRendimientoProveedoresReport = async (fechaInicio = null, fechaFin = null) => {
  try {
    const [proveedores, compras] = await Promise.all([
      proveedorService.getAll(),
      fechaInicio && fechaFin
        ? contabilidadService.getByFechas(fechaInicio, fechaFin)
        : contabilidadService.getAll(),
    ]);

    const gastos = compras.filter((c) => c.tipoMovimiento === 'GASTO');

    const doc = createPDF(
      'Informe de Rendimiento de Proveedores',
      fechaInicio && fechaFin
        ? `Período: ${formatDate(fechaInicio)} - ${formatDate(fechaFin)}`
        : 'Análisis completo de proveedores'
    );

    // Estadísticas generales
    const stats = [
      { label: 'Total Proveedores', value: proveedores.length },
      { label: 'Total Compras', value: gastos.length },
      {
        label: 'Total Invertido',
        value: formatCurrency(gastos.reduce((sum, g) => sum + parseFloat(g.gastos || 0), 0)),
      },
    ];

    let y = addStats(doc, stats, 55);

    // Análisis de proveedores (basado en descripciones de compras)
    y = addSectionTitle(doc, 'Análisis de Proveedores', y);
    
    // Agrupar compras por proveedor (usando descripción como referencia)
    const proveedoresData = {};
    proveedores.forEach((prov) => {
      proveedoresData[prov.nombre] = {
        id: prov.id,
        nombre: prov.nombre,
        ubicacion: prov.ubicacion,
        compras: 0,
        total: 0,
        ultimaCompra: null,
      };
    });

    // Analizar compras (buscando referencias a proveedores en descripciones)
    gastos.forEach((gasto) => {
      const descripcion = (gasto.descripcion || '').toLowerCase();
      proveedores.forEach((prov) => {
        if (descripcion.includes(prov.nombre.toLowerCase())) {
          proveedoresData[prov.nombre].compras++;
          proveedoresData[prov.nombre].total += parseFloat(gasto.gastos || 0);
          const fechaGasto = new Date(gasto.fecha);
          if (
            !proveedoresData[prov.nombre].ultimaCompra ||
            fechaGasto > new Date(proveedoresData[prov.nombre].ultimaCompra)
          ) {
            proveedoresData[prov.nombre].ultimaCompra = gasto.fecha;
          }
        }
      });
    });

    // Filtrar proveedores con compras
    const proveedoresConCompras = Object.values(proveedoresData).filter((p) => p.compras > 0);

    if (proveedoresConCompras.length > 0) {
      const rendimientoTable = proveedoresConCompras.map((p) => [
        String(p.nombre || 'N/A'),
        String(p.ubicacion || 'N/A'),
        String(p.compras || 0),
        formatCurrency(p.total || 0),
        formatCurrency(p.compras > 0 ? (p.total || 0) / p.compras : 0),
        formatDate(p.ultimaCompra),
      ]);

      y = addTable(
        doc,
        [['Proveedor', 'Ubicación', 'Compras', 'Total', 'Promedio', 'Última Compra']],
        rendimientoTable,
        { startY: y }
      );

      // Gráfica de compras por proveedor
      const proveedorLabels = proveedoresConCompras
        .map((p) => p?.nombre || 'N/A')
        .filter(nombre => nombre != null && nombre !== '');
      const proveedorValues = proveedoresConCompras
        .map((p) => parseFloat(p?.total || 0))
        .filter(val => !isNaN(val) && val >= 0);

      if (proveedorLabels.length > 0 && proveedorValues.length > 0 && 
          proveedorLabels.length === proveedorValues.length &&
          proveedorValues.some(val => val > 0)) {
        y = addSectionTitle(doc, 'Gráfica de Compras por Proveedor', y);
        const chartData = {
          labels: proveedorLabels,
          datasets: [
            {
              label: 'Total de Compras',
              data: proveedorValues,
              backgroundColor: 'rgba(118, 75, 162, 0.8)',
            },
          ],
        };
        try {
          const chartImage = await generateBarChart(chartData, 'Compras por Proveedor', 800, 500);
          y = addChartToPDF(doc, chartImage, y, 140, 90);
        } catch (error) {
          console.error('Error al generar gráfica de proveedores:', error);
        }
      }
    } else {
      doc.setFontSize(10);
      doc.setTextColor(128, 128, 128);
      doc.text('No se encontraron compras asociadas a proveedores en el período seleccionado.', 15, y);
      y += 10;
    }

    // Información adicional de proveedores
    y = addSectionTitle(doc, 'Información de Contacto de Proveedores', y);
    const contactoTable = proveedores.map((p) => [
      String(p.nombre || 'N/A'),
      String(p.ubicacion || 'N/A'),
      String(p.nit || 'N/A'),
      String(p.telefono || 'N/A'),
      String(p.correo || 'N/A'),
      formatDate(p.antiguedad),
    ]);

    addTable(
      doc,
      [['Proveedor', 'Ubicación', 'NIT', 'Teléfono', 'Email', 'Antigüedad']],
      contactoTable,
      { startY: y }
    );

    savePDF(
      doc,
      `Informe_Rendimiento_Proveedores_${new Date().toISOString().split('T')[0]}.pdf`
    );
  } catch (error) {
    console.error('Error al generar informe de rendimiento de proveedores:', error);
    throw error;
  }
};

