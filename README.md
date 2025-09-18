## 📊 COVID-19 Dashboard - Análisis de Cumplimiento
📋 Resumen del Proyecto
Este dashboard de COVID-19 visualiza datos epidemiológicos en tiempo real, proporcionando insights sobre casos, muertes y tendencias a nivel global y por país.

## 🎯 Requisitos Cumplidos
✅ 1. Consume una API
API utilizada: disease.sh

Endpoints consumidos:

/v3/covid-19/historical/{country}?lastdays=all (datos históricos)

/v3/covid-19/countries/{country} (datos actuales)

/v3/covid-19/all (datos globales)

✅ 2. Aplica al menos 3 transformaciones de datos
Transformaciones implementadas:

Cálculo de datos diarios (calculateDailyData)

Convierte datos acumulados en valores diarios mediante diferencia entre días consecutivos

Agregación temporal por año (calculateCasesByYear)

Agrupa casos COVID-19 por año (2020, 2021, 2022, 2023)

Simulación de distribución demográfica (stackedDeathsData)

Distribuye muertes totales en grupos de edad simulados (13-17, 18-25, 26-34, 35-44, 45-54, 55+)

Filtrado por rango de fechas (processHistoricalData)

Filtra datos basado en selección de usuario

✅ 3. Muestra ≥ 4 visualizaciones
Gráficos implementados:

📈 Casos Diarios - Tendencia temporal de nuevos casos

📊 Muertes Diarias - Tendencia temporal de nuevas muertes

🥧 Distribución por Año - Gráfico circular de casos por año

📋 Distribución por Edad - Gráfico de áreas apiladas por grupos de edad

Nota: El gráfico de casos acumulados está implementado pero comentado en la UI

✅ 4. Incluye filtros
Filtros implementados:

📅 Rango de Fechas - Selector de fecha inicial y final

🌎 Selección de País - Dropdown con 15 países + opción global

✅ 5. Experiencia & Errores
Estados de carga/error implementados

Tooltips informativos en todos los gráficos

Mensajes de error descriptivos

## ⚠️ Requisitos Parcialmente Cumplidos
🔶 Backend Proxy (Parcial)
Estado: No implementado

Razón: Limitaciones de tiempo durante el desarrollo

Solución actual: Llamadas directas desde el frontend con axios

🔶 Webhook y Trazas (Parcial)
Estado: No implementado

Evidencia: No se generó archivo http_trace.jsonl

🛠️ Stack Tecnológico
Frontend: React 18 + TypeScript + Vite

Visualización: Chart.js + react-chartjs-2

HTTP Client: Axios

Utilidades: date-fns para manejo de fechas

## 🚀 Cómo Ejecutar
bash
 Instalar dependencias
npm install

 Ejecutar en modo desarrollo
npm run dev


## 🔮 Próximas Mejoras
Para cumplir al 100% con los requisitos, se necesitaría:

Implementar backend proxy con Express.js

Agregar sistema de trazas (http_trace.jsonl)

Configurar webhook para envío de evidencias

Implementar funcionalidad de drill-down

Variables de entorno para API keys

📝 Notas Técnicas
Los datos de distribución por edad son simulados con base en patrones epidemiológicos generales

Todas las visualizaciones incluyen tooltips interactivos

El código está completamente tipado con TypeScript
