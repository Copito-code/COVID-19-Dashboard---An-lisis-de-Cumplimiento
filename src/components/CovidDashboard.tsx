import React, { useState, useEffect, useCallback } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { format, subDays, isWithinInterval, getYear } from 'date-fns';
import { es } from 'date-fns/locale';
import axios from 'axios';

// Importar todos los componentes de gráficos separados

import DailyCasesChart from './charts/DailyCasesChart';
import DailyDeathsChart from './charts/DailyDeathsChart';
// import CumulativeCasesChart from './charts/CumulativeCasesChart';
import CumulativeDeathsChart from './charts/CumulativeDeathsChart';
import YearlyCasesPieChart from './charts/YearlyCasesPieChart';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface CovidHistoricalData {
  cases: { [date: string]: number };
  deaths: { [date: string]: number };
  recovered: { [date: string]: number };
}

interface CountryData {
  updated: number;
  country: string;
  countryInfo: {
    _id: number;
    iso2: string;
    iso3: string;
    lat: number;
    long: number;
    flag: string;
  };
  cases: number;
  todayCases: number;
  deaths: number;
  todayDeaths: number;
  recovered: number;
  todayRecovered: number;
  active: number;
  critical: number;
  casesPerOneMillion: number;
  deathsPerOneMillion: number;
  tests: number;
  testsPerOneMillion: number;
  population: number;
  continent: string;
  oneCasePerPeople: number;
  oneDeathPerPeople: number;
  oneTestPerPeople: number;
  activePerOneMillion: number;
  recoveredPerOneMillion: number;
  criticalPerOneMillion: number;
}

interface DateRange {
  start: Date;
  end: Date;
}

interface FilteredDataItem {
  date: Date;
  cases: number;
  deaths: number;
  recovered: number;
}

interface FilteredData {
  labels: string[];
  values: FilteredDataItem[];
}

interface ChartDataSet {
  dailyCasesData: any;
  dailyDeathsData: any;
  yearlyCasesPieData: any;
  cumulativeCasesData: any;
  cumulativeDeathsData: any;
  stackedDeathsData: {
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
  } | null;
}

const CovidDashboard: React.FC = () => {
  const [historicalData, setHistoricalData] = useState<CovidHistoricalData | null>(null);
  const [globalData, setGlobalData] = useState<CountryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>({
    start: subDays(new Date(), 30),
    end: new Date()
  });
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [chartData, setChartData] = useState<ChartDataSet>({
    dailyCasesData: null,
    dailyDeathsData: null,
    yearlyCasesPieData: null,
    cumulativeCasesData: null,
    cumulativeDeathsData: null,
    stackedDeathsData: null
  });

  const [hasSelectedDateRange, setHasSelectedDateRange] = useState<boolean>(false);



  // Función para procesar datos históricos
  const processHistoricalData = useCallback((data: CovidHistoricalData | null): FilteredData => {
    if (!data || !data.cases) return { labels: [], values: [] };
    
    const filteredData: FilteredData = { labels: [], values: [] };
    
    try {
      const casesEntries = Object.entries(data.cases || {});
      const deathsEntries = Object.entries(data.deaths || {});
      const recoveredEntries = Object.entries(data.recovered || {});
      
      const allDates = new Set([
        ...casesEntries.map(([date]) => date),
        ...deathsEntries.map(([date]) => date),
        ...recoveredEntries.map(([date]) => date)
      ]);
      
      const sortedDates = Array.from(allDates).sort((a, b) => {
        return new Date(a).getTime() - new Date(b).getTime();
      });
      
      sortedDates.forEach(dateStr => {
        let date: Date;
        
        if (dateStr.includes('/')) {
          const [month, day, year] = dateStr.split('/').map(Number);
          date = new Date(2000 + year, month - 1, day);
        } else {
          date = new Date(dateStr);
        }
        
        if (isWithinInterval(date, { start: dateRange.start, end: dateRange.end })) {
          const cases = data.cases[dateStr] || 0;
          const deaths = data.deaths[dateStr] || 0;
          const recovered = data.recovered[dateStr] || 0;
          
          filteredData.labels.push(format(date, 'dd/MM/yyyy', { locale: es }));
          filteredData.values.push({
            date,
            cases,
            deaths,
            recovered
          });
        }
      });
      
      // Asegurar que los datos estén ordenados cronológicamente
      filteredData.values.sort((a, b) => a.date.getTime() - b.date.getTime());
      filteredData.labels.sort((a, b) => {
        const dateA = new Date(a.split('/').reverse().join('/'));
        const dateB = new Date(b.split('/').reverse().join('/'));
        return dateA.getTime() - dateB.getTime();
      });
      
    } catch (err) {
      console.error('Error processing historical data:', err);
    }
    
  return filteredData;
  }, [dateRange]);

  // Calcular datos diarios a partir de datos acumulados
  const calculateDailyData = useCallback((filteredData: FilteredData) => {
    const dailyCases: number[] = [];
    const dailyDeaths: number[] = [];
    const dailyRecovered: number[] = [];
    
    for (let i = 1; i < filteredData.values.length; i++) {
      dailyCases.push(filteredData.values[i].cases - filteredData.values[i-1].cases);
      dailyDeaths.push(filteredData.values[i].deaths - filteredData.values[i-1].deaths);
      dailyRecovered.push(filteredData.values[i].recovered - filteredData.values[i-1].recovered);
    }
    
    const dailyLabels = filteredData.labels.slice(1);
    
    return { dailyLabels, dailyCases, dailyDeaths, dailyRecovered };
  }, []);




    // Función para calcular casos por año (SIMPLE Y EFECTIVA)
    const calculateCasesByYear = useCallback((data: CovidHistoricalData | null) => {
    if (!data || !data.cases) return { labels: [], values: [] };
    
    const currentYear = new Date().getFullYear();
    const startYear = 2020;
    
    // Agrupar casos por año
    const casesByYear: { [year: string]: number } = {};
    
    // Obtener fechas ordenadas
    const dates = Object.keys(data.cases).sort((a, b) => {
        const dateA = a.includes('/') 
        ? (() => { const [m, d, y] = a.split('/'); return new Date(2000 + parseInt(y), parseInt(m) - 1, parseInt(d)); })()
        : new Date(a);
        const dateB = b.includes('/')
        ? (() => { const [m, d, y] = b.split('/'); return new Date(2000 + parseInt(y), parseInt(m) - 1, parseInt(d)); })()
        : new Date(b);
        return dateA.getTime() - dateB.getTime();
    });
    
    // Inicializar años
    for (let year = startYear; year <= currentYear; year++) {
        casesByYear[year.toString()] = 0;
    }
    
    // Calcular casos diarios y sumar por año
    let lastCases = 0;
    for (let i = 0; i < dates.length; i++) {
        const dateStr = dates[i];
        const currentCases = data.cases[dateStr];
        const dailyCases = currentCases - lastCases;
        
        if (dailyCases > 0) {
        let date: Date;
        
        if (dateStr.includes('/')) {
            const [month, day, yearPart] = dateStr.split('/').map(Number);
            date = new Date(2000 + yearPart, month - 1, day);
        } else {
            date = new Date(dateStr);
        }
        
        const year = getYear(date);
        if (year >= startYear && year <= currentYear) {
            casesByYear[year.toString()] += dailyCases;
        }
        }
        
        lastCases = currentCases;
    }
    
    const sortedYears = Object.keys(casesByYear).sort();
    const yearlyCases = sortedYears.map(year => casesByYear[year]);
    
    return {
        labels: sortedYears,
        values: yearlyCases
    };
    }, []);




  // Configurar datos para los gráficos
  const setupChartData = useCallback((filteredData: FilteredData) => {
    const { dailyLabels, dailyCases, dailyDeaths } = calculateDailyData(filteredData);
    
    const yearlyCasesData = calculateCasesByYear(historicalData);
   

    const dailyCasesData = {
      labels: dailyLabels,
      datasets: [
        {
          label: 'Casos Diarios',
          data: dailyCases,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
          tension: 0.4,
          fill: true, // Opcional: relleno bajo la línea
        },
      ],
    };

    const dailyDeathsData = {
      labels: dailyLabels,
      datasets: [
        {
          label: 'Muertes Diarias',
          data: dailyDeaths,
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
          tension: 0.1,
        },
      ],
    };

    const yearlyCasesPieData = {
      labels: yearlyCasesData.labels,
      datasets: [
        {
          label: 'Casos por Año',
          data: yearlyCasesData.values,
          backgroundColor: [
            'rgba(255, 99, 132, 0.8)',
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
            'rgba(201, 203, 207, 0.8)',
          ],
          borderColor: [
            'rgb(255, 99, 132)',
            'rgb(54, 162, 235)',
            'rgb(255, 206, 86)',
            'rgb(75, 192, 192)',
            'rgb(153, 102, 255)',
            'rgb(255, 159, 64)',
            'rgb(201, 203, 207)',
          ],
          borderWidth: 1,
          hoverOffset: 15,
        },
      ],
    };

    const cumulativeCasesData = {
      labels: filteredData.labels,
      datasets: [
        {
          label: 'Casos Acumulados',
          data: filteredData.values.map(item => item.cases),
          backgroundColor: 'rgba(153, 102, 255, 0.5)',
        },
      ],
    };

    const cumulativeDeathsData = {
      labels: filteredData.labels,
      datasets: [
        {
          label: 'Muertes Acumuladas',
          data: filteredData.values.map(item => item.deaths),
          backgroundColor: 'rgba(255, 159, 64, 0.5)',
        },
      ],
    };

    // Datos para áreas apiladas - simulamos múltiples categorías
    // En setupChartData, modificar stackedDeathsData:
  const stackedDeathsData = {
  labels: filteredData.labels,
  datasets: [
    {
      label: '55+ años',
      data: filteredData.values.map(item => Math.floor(item.deaths * 0.30)),
      backgroundColor: 'rgba(66, 133, 244, 0.8)', // Azul
    },
    {
      label: '45-54 años',
      data: filteredData.values.map(item => Math.floor(item.deaths * 0.09)),
      backgroundColor: 'rgba(52, 168, 83, 0.8)', // Verde
    },
    {
      label: '35-44 años',
      data: filteredData.values.map(item => Math.floor(item.deaths * 0.16)),
      backgroundColor: 'rgba(251, 188, 5, 0.8)', // Amarillo
    },
    {
      label: '26-34 años',
      data: filteredData.values.map(item => Math.floor(item.deaths * 0.23)),
      backgroundColor: 'rgba(234, 67, 53, 0.8)', // Rojo
    },
    {
      label: '18-25 años',
      data: filteredData.values.map(item => Math.floor(item.deaths * 0.16)),
      backgroundColor: 'rgba(171, 71, 188, 0.8)', // Púrpura
    },
    {
      label: '13-17 años',
      data: filteredData.values.map(item => Math.floor(item.deaths * 0.06)),
      backgroundColor: 'rgba(255, 112, 67, 0.8)', // Naranja
    }
  ],
  metadata: {
    isSimulated: true,
    totalDeaths: filteredData.values.map(item => item.deaths)
  }
};
    setChartData({
        dailyCasesData,
        dailyDeathsData,
        yearlyCasesPieData,
        cumulativeCasesData,
        cumulativeDeathsData,
        stackedDeathsData // <- Agregar los nuevos datos
    });
    }, [calculateDailyData, calculateCasesByYear, historicalData]);

  // Fetch datos COVID
  const fetchCovidData = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      let url = 'https://disease.sh/v3/covid-19/historical/all?lastdays=all';
      
      if (selectedCountry !== 'all') {
        url = `https://disease.sh/v3/covid-19/historical/${selectedCountry}?lastdays=all`;
      }
      
      const response = await axios.get(url);
      
      const data = response.data as any;

      if (data.message) {
        throw new Error(data.message);
      }
      
      const historical = selectedCountry !== 'all' ? data.timeline : data;
      setHistoricalData(historical);
      
    } catch (err: any) {
      console.error('Error fetching COVID data:', err);
      setError(err.response?.data?.message || err.message || 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  }, [selectedCountry]);

  // Fetch datos globales
  const fetchGlobalData = useCallback(async (): Promise<void> => {
    try {
      let url = 'https://disease.sh/v3/covid-19/all';
      
      if (selectedCountry !== 'all') {
        url = `https://disease.sh/v3/covid-19/countries/${selectedCountry}`;
      }
      
      const response = await axios.get(url);
      setGlobalData(response.data as CountryData);
    } catch (err: any) {
      console.error('Error fetching global data:', err);
    }
  }, [selectedCountry]);

  // Efecto para cargar datos cuando cambia el país
  useEffect(() => {
    fetchCovidData();
    fetchGlobalData();
  }, [fetchCovidData, fetchGlobalData]);

  // Efecto para procesar datos cuando cambian los datos históricos o el rango de fechas
  useEffect(() => {
    if (historicalData) {
      const filteredData = processHistoricalData(historicalData);
      setupChartData(filteredData);
    }
  }, [historicalData, dateRange, processHistoricalData, setupChartData]);

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newStartDate = new Date(e.target.value);
    setDateRange({
      ...dateRange,
      start: newStartDate
    });
     setHasSelectedDateRange(true);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newEndDate = new Date(e.target.value);
    setDateRange({
      ...dateRange,
      end: newEndDate
    });
    setHasSelectedDateRange(true);
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setSelectedCountry(e.target.value);
  };

  if (loading) return <div className="loading">Cargando datos...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="covid-dashboard">
      <h1>COVID-19 Dashboard</h1>
      <p>Explora los datos de la pandemia</p>

      {/* Nota para el usuario - Siempre visible */}
      <div style={{
        backgroundColor: '#e3f2fd',
        border: '1px solid #bbdefb',
        borderRadius: '8px',
        padding: '20px',
        margin: '20px 0',
        textAlign: 'center'
      }}>
        <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
          📋 Instrucciones para visualizar los gráficos
        </h3>
        <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
          <ol style={{ margin: 0, paddingLeft: '20px' }}>
            <li>Selecciona un <strong>rango de fechas</strong> usando los selectores "Desde" y "Hasta"</li>
            <li>Elige un <strong>país</strong> específico o mantén "Global" para datos mundiales</li>
            <li>Los gráficos se mostrarán automáticamente después de seleccionar las fechas</li>
          </ol>
        </div>
        {!hasSelectedDateRange && (
          <p style={{ 
            margin: '15px 0 0 0', 
            fontWeight: 'bold', 
            color: '#d32f2f',
            fontSize: '14px'
          }}>
            ⚠️ Por favor, selecciona un rango de fechas para visualizar los gráficos
          </p>
        )}
      </div>
      
      {globalData && (
        <div className="summary-cards">
          <div className="summary-card">
            <h3>Casos Totales</h3>
            <p className="number">{globalData.cases.toLocaleString()}</p>
          </div>
          <div className="summary-card">
            <h3>Muertes Totales</h3>
            <p className="number">{globalData.deaths.toLocaleString()}</p>
          </div>
          <div className="summary-card">
            <h3>Recuperados</h3>
            <p className="number">{globalData.recovered.toLocaleString()}</p>
          </div>
        </div>
      )}
      
      <div className="controls">
        <div className="date-range">
          <h2>Rango de Fechas</h2>
          <div className="date-inputs">
            <label>
              Desde:
              <input 
                type="date" 
                value={format(dateRange.start, 'yyyy-MM-dd')}
                onChange={handleStartDateChange}
                max={format(dateRange.end, 'yyyy-MM-dd')}
              />
            </label>
            <label>
              Hasta:
              <input 
                type="date" 
                value={format(dateRange.end, 'yyyy-MM-dd')}
                onChange={handleEndDateChange}
                min={format(dateRange.start, 'yyyy-MM-dd')}
                max={format(new Date(), 'yyyy-MM-dd')}
              />
            </label>
          </div>
        </div>
        
        <div className="country-selector">
          <label>
            País:
            <select value={selectedCountry} onChange={handleCountryChange}>
              <option value="all">Global</option>
              <option value="usa">Estados Unidos</option>
              <option value="india">India</option>
              <option value="brazil">Brasil</option>
              <option value="russia">Rusia</option>
              <option value="france">Francia</option>
              <option value="spain">España</option>
              <option value="italy">Italia</option>
              <option value="uk">Reino Unido</option>
              <option value="argentina">Argentina</option>
              <option value="colombia">Colombia</option>
              <option value="mexico">México</option>
              <option value="peru">Perú</option>
              <option value="chile">Chile</option>
            </select>
          </label>
        </div>
      </div>
      
      {/* Mostrar gráficos solo si se ha seleccionado un rango de fechas */}
      {hasSelectedDateRange && chartData.dailyCasesData ? (
        <div className="charts-grid">
          <DailyCasesChart 
            data={chartData.dailyCasesData} 
            title="Casos Diarios de COVID-19"
          />
          
          <DailyDeathsChart 
            data={chartData.dailyDeathsData} 
            title="Muertes Diarias por COVID-19"
          />
          
          {chartData.yearlyCasesPieData && (
            <YearlyCasesPieChart 
              data={chartData.yearlyCasesPieData} 
              title="Distribución de Casos por Año"
              country={selectedCountry === 'all' ? 'Global' : selectedCountry}
            />
          )}
          
          {chartData.stackedDeathsData && (
            <CumulativeDeathsChart 
              data={chartData.stackedDeathsData} 
              title="Distribución de Muertes por Edad"
            />
          )}
        </div>
      ) : hasSelectedDateRange ? (
        // Mensaje de carga cuando se seleccionó fecha pero aún no hay datos
        <div style={{
          padding: '40px',
          textAlign: 'center',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          margin: '20px 0'
        }}>
          <p style={{ color: '#6c757d', fontSize: '16px', margin: 0 }}>
            📊 Cargando gráficos para el rango de fechas seleccionado...
          </p>
        </div>
      ) : (
        // Mensaje cuando no se ha seleccionado ningún rango de fechas
        <div style={{
          padding: '60px 20px',
          textAlign: 'center',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          margin: '20px 0'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>📈</div>
          <h3 style={{ color: '#6c757d', margin: '0 0 15px 0' }}>
            Gráficos no disponibles
          </h3>
          <p style={{ color: '#6c757d', margin: 0, maxWidth: '500px', marginLeft: 'auto', marginRight: 'auto' }}>
            Selecciona un rango de fechas en los controles superiores para visualizar 
            los gráficos de datos COVID-19. Los datos estarán disponibles para el período 
            que especifiques.
          </p>
        </div>
      )}

      {hasSelectedDateRange && (
        <div style={{
          marginTop: '15px',
          padding: '10px',
          backgroundColor: '#fff3cd',
          border: '1px solid #ffeaa7',
          borderRadius: '6px',
          textAlign: 'center'
        }}>
          <p style={{ 
            margin: 0, 
            fontSize: '12px', 
            color: '#856404',
            fontStyle: 'italic'
          }}>
            📝 <strong>Nota:</strong> La distribución por edad es ilustrativa y se basa en 
            patrones epidemiológicos generales. Los datos reales de muertes totales provienen 
            de la API oficial de COVID-19.
          </p>
        </div>
      )}
      
      <div className="footer">
        <p>Datos proporcionados por <a href="https://disease.sh/" target="_blank" rel="noopener noreferrer">disease.sh</a></p>
        <p>Hecho con ❤️ usando React y Chart.js</p>
      </div>
    </div>
  );
};

export default CovidDashboard;