import React from 'react';
import { Pie } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';

interface YearlyCasesPieChartProps {
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor: string[];
      borderColor: string[];
      borderWidth: number;
      hoverOffset: number;
    }[];
  };
  title?: string;
  country?: string;
}

const YearlyCasesPieChart: React.FC<YearlyCasesPieChartProps> = ({ 
  data, 
  title, 
  country = 'Global' 
}) => {
  const options: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: {
        display: false, // Ocultamos la leyenda nativa de Chart.js
      },
      title: {
        display: true,
        text: title || `Casos por Año - ${country}`,
        font: {
          size: 16,
          weight: 'bold'
        },
        padding: {
          top: 10,
          bottom: 20
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
            return `${label}: ${value.toLocaleString()} casos (${percentage}%)`;
          }
        }
      }
    },
    layout: {
      padding: {
        right: 20
      }
    }
  };

  // Calcular total de casos
  const totalCases = data.datasets[0].data.reduce((sum, value) => sum + value, 0);

  return (
    <div className="chart-container pie-chart-container">
      <div className="pie-chart-title">
        <h3>{title || `Casos por Año - ${country}`}</h3>
        <p className="total-cases">Total: {totalCases.toLocaleString()} casos</p>
      </div>
      
      <div className="pie-chart-content">
        <div style={{ flex: '1', minWidth: '280px', maxWidth: '320px' }}>
          <Pie data={data} options={options} />
        </div>
        
        <div className="pie-custom-legend">
          {data.labels.map((label, index) => {
            const value = data.datasets[0].data[index];
            const percentage = totalCases > 0 ? Math.round((value / totalCases) * 100) : 0;
            
            return (
              <div key={index} className="legend-item">
                <span 
                  className="legend-color" 
                  style={{ backgroundColor: data.datasets[0].backgroundColor[index] }}
                ></span>
                <span className="legend-text">
                  {label}: {value.toLocaleString()} ({percentage}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default YearlyCasesPieChart;