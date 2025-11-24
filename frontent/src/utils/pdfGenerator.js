import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Utilidades para generar PDFs con formato profesional
 */

/**
 * Crea un PDF con encabezado y pie de página estándar
 * @param {string} title - Título del documento
 * @param {string} subtitle - Subtítulo del documento
 * @returns {jsPDF} - Instancia del PDF
 */
export const createPDF = (title, subtitle = '') => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Colores del tema
  const primaryColor = [102, 126, 234]; // #667eea
  const secondaryColor = [118, 75, 162]; // #764ba2
  const textColor = [51, 51, 51];
  const lightGray = [240, 240, 240];
  
  // Encabezado con gradiente
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  // Logo/Icono (texto por ahora)
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 15, 25);
  
  // Subtítulo
  if (subtitle) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(subtitle, 15, 35);
  }
  
  // Fecha de generación
  const fecha = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  doc.setFontSize(10);
  doc.text(`Generado el: ${fecha}`, pageWidth - 15, 25, { align: 'right' });
  
  // Línea separadora
  doc.setDrawColor(...secondaryColor);
  doc.setLineWidth(0.5);
  doc.line(15, 45, pageWidth - 15, 45);
  
  // Resetear color de texto
  doc.setTextColor(...textColor);
  
  // Guardar referencia para agregar footer antes de guardar
  doc._addFooter = () => {
    const totalPages = doc.internal.getNumberOfPages();
    
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `Página ${i} de ${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
      
      // Línea en el pie
      doc.setDrawColor(200, 200, 200);
      doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);
    }
  };
  
  return doc;
};

/**
 * Agrega una tabla al PDF usando autoTable
 * @param {jsPDF} doc - Instancia del PDF
 * @param {Array} head - Encabezados de la tabla
 * @param {Array} body - Datos de la tabla
 * @param {Object} options - Opciones adicionales
 */
export const addTable = (doc, head, body, options = {}) => {
  try {
    const defaultOptions = {
      startY: options.startY || 55,
      head: head,
      body: body,
      theme: 'striped',
      headStyles: {
        fillColor: [102, 126, 234],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 10,
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [51, 51, 51],
      },
      alternateRowStyles: {
        fillColor: [250, 250, 250],
      },
      margin: { left: 15, right: 15 },
      styles: {
        cellPadding: 3,
        overflow: 'linebreak',
        cellWidth: 'auto',
      },
      ...options,
    };
    
    // Usar autoTable como función, pasando doc como primer argumento
    autoTable(doc, defaultOptions);
    
    // Verificar que lastAutoTable existe antes de acceder a finalY
    if (doc.lastAutoTable && doc.lastAutoTable.finalY) {
      return doc.lastAutoTable.finalY + 10;
    }
    // Si no hay tabla, retornar una posición por defecto
    return (options.startY || 55) + 50;
  } catch (error) {
    console.error('Error al agregar tabla:', error);
    throw error;
  }
};

/**
 * Agrega un título de sección al PDF
 * @param {jsPDF} doc - Instancia del PDF
 * @param {string} text - Texto del título
 * @param {number} y - Posición Y
 */
export const addSectionTitle = (doc, text, y) => {
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(102, 126, 234);
  doc.text(text, 15, y);
  
  // Línea debajo del título
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setDrawColor(102, 126, 234);
  doc.setLineWidth(0.5);
  doc.line(15, y + 2, pageWidth - 15, y + 2);
  
  // Resetear color
  doc.setTextColor(51, 51, 51);
  
  return y + 10;
};

/**
 * Agrega información de resumen (estadísticas)
 * @param {jsPDF} doc - Instancia del PDF
 * @param {Array} stats - Array de objetos {label, value}
 * @param {number} y - Posición Y inicial
 */
export const addStats = (doc, stats, y) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  const statsPerRow = 3;
  const boxWidth = (pageWidth - 45) / statsPerRow; // 15px margin each side + gaps
  
  stats.forEach((stat, index) => {
    const col = index % statsPerRow;
    const row = Math.floor(index / statsPerRow);
    const x = 15 + col * (boxWidth + 7.5);
    const currentY = y + row * 25;
    
    // Caja de estadística
    doc.setFillColor(245, 247, 250);
    doc.roundedRect(x, currentY, boxWidth, 20, 3, 3, 'F');
    
    // Label
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128, 128, 128);
    doc.text(stat.label, x + 5, currentY + 8);
    
    // Value
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(102, 126, 234);
    doc.text(String(stat.value), x + 5, currentY + 16);
  });
  
  return y + Math.ceil(stats.length / statsPerRow) * 25 + 10;
};

/**
 * Guarda el PDF con un nombre de archivo
 * @param {jsPDF} doc - Instancia del PDF
 * @param {string} filename - Nombre del archivo
 */
export const savePDF = (doc, filename) => {
  try {
    // Agregar footer antes de guardar si existe el método
    if (doc._addFooter && typeof doc._addFooter === 'function') {
      doc._addFooter();
    }
    
    // Guardar el PDF
    doc.save(filename);
  } catch (error) {
    console.error('Error al guardar PDF:', error);
    throw new Error(`Error al guardar el PDF: ${error.message}`);
  }
};

/**
 * Formatea un número como moneda
 * @param {number} amount - Cantidad
 * @returns {string} - Cantidad formateada
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
};

/**
 * Formatea una fecha
 * @param {string|Date} date - Fecha
 * @returns {string} - Fecha formateada
 */
export const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Agrega una gráfica al PDF
 * @param {jsPDF} doc - Instancia del PDF
 * @param {string} imageData - URL de la imagen en base64
 * @param {number} y - Posición Y inicial
 * @param {number} width - Ancho de la gráfica (en mm)
 * @param {number} height - Alto de la gráfica (en mm)
 * @returns {number} - Nueva posición Y después de la gráfica
 */
export const addChartToPDF = (doc, imageData, y, width = 140, height = 100) => {
  try {
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Verificar si hay espacio en la página actual
    if (y + height > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
    
    const x = (pageWidth - width) / 2; // Centrar la gráfica
    
    // Agregar la imagen con mejor calidad
    doc.addImage(imageData, 'PNG', x, y, width, height, undefined, 'FAST');
    
    return y + height + 10;
  } catch (error) {
    console.error('Error al agregar gráfica al PDF:', error);
    throw error;
  }
};

