import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  BarController,
  LineController,
  PieController,
  DoughnutController,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import html2canvas from 'html2canvas';

// Registrar componentes de Chart.js
Chart.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  BarController,
  LineController,
  PieController,
  DoughnutController,
  ChartDataLabels
);

/**
 * Genera una gráfica y la convierte a imagen base64
 * @param {Object} config - Configuración de la gráfica
 * @param {string} type - Tipo de gráfica ('bar', 'line', 'pie', 'doughnut')
 * @param {number} width - Ancho de la gráfica en píxeles
 * @param {number} height - Alto de la gráfica en píxeles
 * @returns {Promise<string>} - URL de la imagen en base64
 */
export const generateChartImage = async (config, type = 'bar', width = 1200, height = 800) => {
  return new Promise((resolve, reject) => {
    try {
      // Validar que config existe y tiene la estructura correcta
      if (!config || !config.data) {
        reject(new Error('Config debe tener una propiedad data'));
        return;
      }

      if (!config.data.labels || !Array.isArray(config.data.labels)) {
        reject(new Error('data.labels debe ser un array'));
        return;
      }

      if (!config.data.datasets || !Array.isArray(config.data.datasets) || config.data.datasets.length === 0) {
        reject(new Error('data.datasets debe ser un array con al menos un elemento'));
        return;
      }

      // Validar que config.options existe
      if (!config.options) {
        config.options = {};
      }

      // Aumentar resolución para mejor calidad (2x para retina)
      const scale = 2;
      const scaledWidth = width * scale;
      const scaledHeight = height * scale;

      // Crear un contenedor temporal para la gráfica
      const container = document.createElement('div');
      container.style.width = `${width}px`;
      container.style.height = `${height}px`;
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '-9999px';
      container.style.backgroundColor = '#ffffff';
      container.style.padding = '20px';
      container.style.boxSizing = 'border-box';
      document.body.appendChild(container);

      // Crear el canvas para Chart.js con alta resolución
      const chartCanvas = document.createElement('canvas');
      chartCanvas.width = scaledWidth;
      chartCanvas.height = scaledHeight;
      chartCanvas.style.width = `${width}px`;
      chartCanvas.style.height = `${height}px`;
      container.appendChild(chartCanvas);

      // Configuración completa de la gráfica con mejor estilo
      const chartConfig = {
        type: type,
        data: config.data,
        options: {
          ...config.options,
          responsive: false,
          maintainAspectRatio: false,
          devicePixelRatio: scale,
          animation: {
            duration: 0, // Sin animación para renderizado más rápido
          },
          plugins: {
            ...config.options?.plugins,
            legend: {
              ...config.options?.plugins?.legend,
              display: config.options?.plugins?.legend?.display !== false,
              labels: {
                ...config.options?.plugins?.legend?.labels,
                font: {
                  size: 14 * scale,
                  weight: '500',
                },
                padding: 15,
                usePointStyle: true,
              },
            },
            title: {
              ...config.options?.plugins?.title,
              font: {
                size: (config.options?.plugins?.title?.font?.size || 18) * scale,
                weight: 'bold',
              },
              padding: {
                top: 10 * scale,
                bottom: 20 * scale,
              },
            },
          },
          layout: {
            padding: {
              top: 10 * scale,
              bottom: 10 * scale,
              left: 10 * scale,
              right: 10 * scale,
            },
          },
        },
      };

      // Crear la gráfica
      const chart = new Chart(chartCanvas, chartConfig);

      // Esperar a que la gráfica se renderice completamente
      setTimeout(async () => {
        try {
          // Usar directamente el canvas de Chart.js para mejor calidad
          const imageData = chartCanvas.toDataURL('image/png', 1.0);

          // Limpiar
          chart.destroy();
          document.body.removeChild(container);

          resolve(imageData);
        } catch (error) {
          chart.destroy();
          if (container.parentNode) {
            document.body.removeChild(container);
          }
          reject(error);
        }
      }, 800); // Esperar más tiempo para renderizado completo
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Genera una gráfica de barras
 * @param {Object} data - Datos de la gráfica {labels: [], datasets: []}
 * @param {string} title - Título de la gráfica
 * @param {number} width - Ancho
 * @param {number} height - Alto
 * @returns {Promise<string>} - URL de la imagen
 */
export const generateBarChart = async (data, title, width = 800, height = 500) => {
  // Validar datos de entrada
  if (!data) {
    throw new Error('Los datos son requeridos para generar la gráfica');
  }

  if (!data.labels || !Array.isArray(data.labels) || data.labels.length === 0) {
    throw new Error('data.labels debe ser un array no vacío');
  }

  if (!data.datasets || !Array.isArray(data.datasets) || data.datasets.length === 0) {
    throw new Error('data.datasets debe ser un array no vacío');
  }

  // Limpiar y validar datos
  const cleanedData = {
    labels: data.labels.filter(label => label != null && label !== ''),
    datasets: data.datasets.map((dataset) => {
      // Filtrar valores null/undefined y convertir a números
      const cleanData = (dataset.data || []).map(value => {
        const numValue = parseFloat(value);
        return isNaN(numValue) ? 0 : numValue;
      });

      return {
        ...dataset,
        label: dataset.label || 'Datos',
        data: cleanData,
        backgroundColor: dataset.backgroundColor || 'rgba(102, 126, 234, 0.8)',
        borderColor: dataset.borderColor || dataset.backgroundColor || 'rgba(102, 126, 234, 1)',
        borderRadius: 6,
        borderSkipped: false,
        barThickness: 'flex',
        maxBarThickness: 50,
      };
    }),
  };

  // Asegurar que labels y datasets tengan la misma longitud
  if (cleanedData.labels.length === 0 || cleanedData.datasets.some(ds => ds.data.length === 0)) {
    throw new Error('Los datos no contienen valores válidos para generar la gráfica');
  }

  const config = {
    data: cleanedData,
    options: {
      plugins: {
        title: {
          display: true,
          text: title,
          font: {
            size: 18,
            weight: 'bold',
          },
          color: '#333',
          padding: {
            top: 10,
            bottom: 15,
          },
        },
        legend: {
          display: true,
          position: 'top',
          align: 'center',
          labels: {
            font: {
              size: 17,
              weight: '500',
            },
            padding: 12,
            usePointStyle: true,
            boxWidth: 12,
            boxPadding: 8,
            textAlign: 'left',
          },
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 10,
          titleFont: {
            size: 13,
            weight: 'bold',
          },
          bodyFont: {
            size: 12,
          },
        },
        datalabels: {
          anchor: 'end',
          align: 'top',
          font: {
            size: 17,
            weight: 'bold',
          },
          color: '#333',
          formatter: (value) => {
            // Formatear números grandes
            if (value >= 1000000) {
              return (value / 1000000).toFixed(1) + 'M';
            } else if (value >= 1000) {
              return (value / 1000).toFixed(1) + 'K';
            }
            return value.toLocaleString();
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            font: {
              size: 11,
            },
            padding: 8,
            callback: function(value) {
              if (value >= 1000000) {
                return (value / 1000000).toFixed(1) + 'M';
              } else if (value >= 1000) {
                return (value / 1000).toFixed(1) + 'K';
              }
              return value;
            },
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
            drawBorder: false,
          },
        },
        x: {
          ticks: {
            font: {
              size: 11,
            },
            padding: 8,
            maxRotation: 45,
            minRotation: 0,
          },
          grid: {
            display: false,
          },
        },
      },
    },
  };

  return generateChartImage(config, 'bar', width, height);
};

/**
 * Genera una gráfica de líneas
 * @param {Object} data - Datos de la gráfica
 * @param {string} title - Título de la gráfica
 * @param {number} width - Ancho
 * @param {number} height - Alto
 * @returns {Promise<string>} - URL de la imagen
 */
export const generateLineChart = async (data, title, width = 800, height = 500) => {
  // Validar datos de entrada
  if (!data) {
    throw new Error('Los datos son requeridos para generar la gráfica');
  }

  if (!data.labels || !Array.isArray(data.labels) || data.labels.length === 0) {
    throw new Error('data.labels debe ser un array no vacío');
  }

  if (!data.datasets || !Array.isArray(data.datasets) || data.datasets.length === 0) {
    throw new Error('data.datasets debe ser un array no vacío');
  }

  // Limpiar y validar datos
  const cleanedData = {
    labels: data.labels.filter(label => label != null && label !== ''),
    datasets: data.datasets.map((dataset) => {
      // Filtrar valores null/undefined y convertir a números
      const cleanData = (dataset.data || []).map(value => {
        const numValue = parseFloat(value);
        return isNaN(numValue) ? 0 : numValue;
      });

      return {
        ...dataset,
        label: dataset.label || 'Datos',
        data: cleanData,
        borderColor: dataset.borderColor || 'rgba(102, 126, 234, 1)',
        backgroundColor: dataset.backgroundColor || 'rgba(102, 126, 234, 0.2)',
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#fff',
        pointBorderWidth: 2,
        fill: dataset.fill !== undefined ? dataset.fill : true,
      };
    }),
  };

  // Asegurar que labels y datasets tengan la misma longitud
  if (cleanedData.labels.length === 0 || cleanedData.datasets.some(ds => ds.data.length === 0)) {
    throw new Error('Los datos no contienen valores válidos para generar la gráfica');
  }

  const config = {
    data: cleanedData,
    options: {
      plugins: {
        title: {
          display: true,
          text: title,
          font: {
            size: 18,
            weight: 'bold',
          },
          color: '#333',
          padding: {
            top: 10,
            bottom: 15,
          },
        },
        legend: {
          display: true,
          position: 'top',
          align: 'center',
          labels: {
            font: {
              size: 12,
              weight: '500',
            },
            padding: 12,
            usePointStyle: true,
            boxWidth: 12,
            boxPadding: 8,
            textAlign: 'left',
          },
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 10,
          titleFont: {
            size: 13,
            weight: 'bold',
          },
          bodyFont: {
            size: 12,
          },
        },
        datalabels: {
          anchor: 'end',
          align: 'top',
          font: {
            size: 10,
            weight: 'bold',
          },
          color: '#333',
          formatter: (value) => {
            if (value >= 1000000) {
              return (value / 1000000).toFixed(1) + 'M';
            } else if (value >= 1000) {
              return (value / 1000).toFixed(1) + 'K';
            }
            return value.toLocaleString();
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            font: {
              size: 11,
            },
            padding: 8,
            callback: function(value) {
              if (value >= 1000000) {
                return (value / 1000000).toFixed(1) + 'M';
              } else if (value >= 1000) {
                return (value / 1000).toFixed(1) + 'K';
              }
              return value;
            },
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
            drawBorder: false,
          },
        },
        x: {
          ticks: {
            font: {
              size: 11,
            },
            padding: 8,
            maxRotation: 45,
            minRotation: 0,
          },
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
            drawBorder: false,
          },
        },
      },
    },
  };

  return generateChartImage(config, 'line', width, height);
};

/**
 * Genera una gráfica de pastel
 * @param {Object} data - Datos de la gráfica
 * @param {string} title - Título de la gráfica
 * @param {number} width - Ancho
 * @param {number} height - Alto
 * @returns {Promise<string>} - URL de la imagen
 */
export const generatePieChart = async (data, title, width = 600, height = 600) => {
  // Validar datos de entrada
  if (!data) {
    throw new Error('Los datos son requeridos para generar la gráfica');
  }

  if (!data.labels || !Array.isArray(data.labels) || data.labels.length === 0) {
    throw new Error('data.labels debe ser un array no vacío');
  }

  if (!data.datasets || !Array.isArray(data.datasets) || data.datasets.length === 0) {
    throw new Error('data.datasets debe ser un array no vacío');
  }

  // Limpiar y validar datos
  const cleanedLabels = data.labels.filter(label => label != null && label !== '');
  
  const cleanedData = {
    labels: cleanedLabels,
    datasets: data.datasets.map((dataset) => {
      // Filtrar valores null/undefined y convertir a números
      const cleanData = (dataset.data || []).map(value => {
        const numValue = parseFloat(value);
        return isNaN(numValue) ? 0 : numValue;
      });

      // Filtrar etiquetas y datos que correspondan
      const filteredLabels = cleanedLabels;
      const filteredData = cleanData.slice(0, filteredLabels.length);

      // Colores por defecto para gráficas de pastel
      const defaultColors = [
        'rgba(102, 126, 234, 0.8)',
        'rgba(118, 75, 162, 0.8)',
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)',
        'rgba(153, 102, 255, 0.8)',
        'rgba(255, 159, 64, 0.8)',
      ];

      const backgroundColor = Array.isArray(dataset.backgroundColor)
        ? dataset.backgroundColor
        : defaultColors.slice(0, filteredData.length);

      return {
        ...dataset,
        label: dataset.label || 'Datos',
        data: filteredData,
        backgroundColor: backgroundColor.length === filteredData.length
          ? backgroundColor
          : defaultColors.slice(0, filteredData.length),
        borderWidth: 2,
        borderColor: '#ffffff',
      };
    }),
  };

  // Asegurar que labels y datasets tengan datos válidos
  if (cleanedData.labels.length === 0 || cleanedData.datasets.some(ds => ds.data.length === 0)) {
    throw new Error('Los datos no contienen valores válidos para generar la gráfica');
  }

  // Asegurar que al menos un valor sea mayor que 0
  const hasValidData = cleanedData.datasets.some(ds =>
    ds.data.some(value => value > 0)
  );

  if (!hasValidData) {
    throw new Error('Los datos deben contener al menos un valor mayor que 0');
  }

  const config = {
    data: cleanedData,
    options: {
      plugins: {
        title: {
          display: true,
          text: title,
          font: {
            size: 18,
            weight: 'bold',
          },
          color: '#333',
          padding: {
            top: 10,
            bottom: 15,
          },
        },
        legend: {
          display: true,
          position: 'right',
          align: 'center',
          labels: {
            font: {
              size: 12,
              weight: '500',
            },
            padding: 15,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 12,
            boxPadding: 8,
            textAlign: 'left',
            generateLabels: function(chart) {
              const chartData = chart.data;
              if (chartData && chartData.labels && chartData.labels.length && 
                  chartData.datasets && chartData.datasets.length) {
                const dataset = chartData.datasets[0];
                if (!dataset || !dataset.data || !Array.isArray(dataset.data)) {
                  return [];
                }
                const total = dataset.data.reduce((a, b) => (a || 0) + (b || 0), 0);
                if (total === 0) {
                  return [];
                }
                return chartData.labels.map((label, i) => {
                  const value = dataset.data[i] || 0;
                  const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
                  const fillStyle = Array.isArray(dataset.backgroundColor)
                    ? (dataset.backgroundColor[i] || dataset.backgroundColor[0] || '#999')
                    : (dataset.backgroundColor || '#999');
                  return {
                    text: `  ${label || 'N/A'}: ${value} (${percentage}%)`,
                    fillStyle: fillStyle,
                    hidden: false,
                    index: i,
                  };
                });
              }
              return [];
            },
          },
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 10,
          titleFont: {
            size: 13,
            weight: 'bold',
          },
          bodyFont: {
            size: 12,
          },
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.parsed || 0;
              const datasetData = context.dataset.data || [];
              const total = datasetData.reduce((a, b) => (a || 0) + (b || 0), 0);
              const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
              return `${label}: ${value} (${percentage}%)`;
            },
          },
        },
        datalabels: {
          display: true,
          color: '#fff',
          font: {
            size: 24,
            weight: 'bold',
            family: 'Arial, sans-serif',
          },
          textStrokeColor: '#000',
          textStrokeWidth: 3,
          textShadowBlur: 4,
          textShadowColor: 'rgba(0, 0, 0, 0.7)',
          textAlign: 'center',
          anchor: 'center',
          clamp: false,
          clip: false,
          formatter: (value, ctx) => {
            if (!ctx || !ctx.dataset || !ctx.dataset.data || !Array.isArray(ctx.dataset.data)) {
              return '';
            }
            const datasetData = ctx.dataset.data || [];
            const total = datasetData.reduce((a, b) => (a || 0) + (b || 0), 0);
            if (total === 0) {
              return '';
            }
            const numValue = parseFloat(value) || 0;
            const percentage = ((numValue / total) * 100).toFixed(1);
            return parseFloat(percentage) > 3 ? `${percentage}%` : ''; // Mostrar si es mayor al 3%
          },
        },
      },
    },
  };

  return generateChartImage(config, 'pie', width, height);
};

/**
 * Agrega una imagen al PDF
 * @param {jsPDF} doc - Instancia del PDF
 * @param {string} imageData - URL de la imagen en base64
 * @param {number} x - Posición X
 * @param {number} y - Posición Y
 * @param {number} width - Ancho de la imagen
 * @param {number} height - Alto de la imagen
 */
export const addImageToPDF = (doc, imageData, x, y, width, height) => {
  try {
    doc.addImage(imageData, 'PNG', x, y, width, height);
  } catch (error) {
    console.error('Error al agregar imagen al PDF:', error);
    throw error;
  }
};

