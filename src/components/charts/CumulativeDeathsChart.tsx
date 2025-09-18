import React from 'react';
import { Bar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';

interface CumulativeDeathsChartProps {
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor: string;
    }[];
    metadata?: {
      isSimulated: boolean;
      totalDeaths: number[];
    };
  };
  title?: string;
}

const CumulativeDeathsChart: React.FC<CumulativeDeathsChartProps> = ({ data, title }) => {
  // const isSimulated = data.metadata?.isSimulated || false;

  // Calcular porcentajes si tenemos datos de totales
  const calculatePercentages = () => {
    if (!data || !data.datasets || data.datasets.length === 0) return data;
    
    // Si tenemos metadata con totales, calcular porcentajes
    if (data.metadata?.totalDeaths && data.metadata.totalDeaths.length > 0) {
      const lastIndex = data.metadata.totalDeaths.length - 1;
      const total = data.metadata.totalDeaths[lastIndex];
      
      if (total > 0) {
        const newDatasets = data.datasets.map(dataset => {
          const lastValue = dataset.data[lastIndex] || 0;
          const percentage = (lastValue / total) * 100;
          return {
            ...dataset,
            data: [percentage] // Solo mostramos el último valor como porcentaje
          };
        });
        
        return {
          labels: [data.labels[lastIndex]], // Solo la última fecha
          datasets: newDatasets
        };
      }
    }
    
    return data;
  };

  const percentageData = calculatePercentages();

  const chartData = {
    labels: percentageData.datasets.map(dataset => dataset.label).reverse(),
    datasets: [
      {
        label: 'Porcentaje',
        data: percentageData.datasets.map(dataset => dataset.data[0]).reverse(),
        backgroundColor: percentageData.datasets.map(dataset => dataset.backgroundColor).reverse(),
        borderColor: percentageData.datasets.map(dataset => 
          dataset.backgroundColor.replace('0.8', '1').replace('0.6', '1')
        ).reverse(),
        borderWidth: 1,
        borderRadius: 4,
        hoverBackgroundColor: percentageData.datasets.map(dataset => 
          dataset.backgroundColor.replace('0.8', '0.9').replace('0.6', '0.9')
        ).reverse(),
      }
    ]
  };

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: title || '📊 Distribución de Muertes por Edad',
        font: {
          size: 16,
          weight: 'bold'
        },
        padding: {
          top: 10,
          bottom: 15
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `${context.parsed.x.toFixed(1)}%`;
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Porcentaje',
          font: {
            weight: 'bold',
            size: 12
          },
          color: '#2c3e50'
        },
        ticks: {
          callback: function(value) {
            return value + '%';
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Grupos de Edad',
          font: {
            weight: 'bold',
            size: 12
          },
          color: '#2c3e50'
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    },
    maintainAspectRatio: false
  };

  return (
    <div className="chart-container">
      <Bar data={chartData} options={options} />

      
    </div>
  );
};

export default CumulativeDeathsChart;