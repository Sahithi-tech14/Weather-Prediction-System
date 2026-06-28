/**
 * Weather Prediction System - Export Module
 * Handles exporting weather data as PDF, CSV, and PNG
 */

(function() {
    'use strict';

    // Export configuration
    const EXPORT_CONFIG = {
        pdf: {
            title: 'Weather Report',
            filename: 'weather-report.pdf'
        },
        csv: {
            filename: 'weather-forecast.csv'
        },
        png: {
            filename: 'weather-charts.zip'
        }
    };

    // DOM elements
    let exportButtons = null;

    /**
     * Initialize export module
     */
    function init() {
        exportButtons = document.querySelectorAll('.export-button');

        // Setup event listeners
        exportButtons.forEach(button => {
            button.addEventListener('click', handleExport);
        });
    }

    /**
     * Handle export button click
     */
    async function handleExport(e) {
        const format = e.currentTarget.dataset.format;
        const weatherApp = window.WeatherApp?.getState();

        if (!weatherApp || !weatherApp.currentWeather) {
            showError('Please search for a city first');
            return;
        }

        // Show loading state
        setButtonLoading(e.currentTarget, true);

        try {
            switch (format) {
                case 'pdf':
                    await exportPDF();
                    break;
                case 'csv':
                    exportCSV();
                    break;
                case 'png':
                    await exportCharts();
                    break;
                default:
                    showError('Export format not supported');
            }
        } catch (error) {
            console.error('Export error:', error);
            showError('Failed to export data: ' + error.message);
        } finally {
            setButtonLoading(e.currentTarget, false);
        }
    }

    /**
     * Export weather report as PDF
     */
    async function exportPDF() {
        const state = window.WeatherApp?.getState();
        if (!state?.currentWeather) {
            throw new Error('No weather data available');
        }

        const weather = state.currentWeather;
        const predictions = state.predictions;
        const forecast = state.forecast;

        // Create PDF content using HTML
        const pdfContent = generatePDFHTML(weather, predictions, forecast);

        // Create a new window for printing
        const printWindow = window.open('', '_blank');
        printWindow.document.write(pdfContent);
        printWindow.document.close();

        // Trigger print dialog for PDF
        setTimeout(() => {
            printWindow.print();
        }, 500);

        showSuccess('PDF ready for download');
    }

    /**
     * Generate PDF HTML content
     */
    function generatePDFHTML(weather, predictions, forecast) {
        const date = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        let forecastRows = '';
        if (forecast && forecast.length > 0) {
            forecast.forEach(day => {
                forecastRows += `
                    <tr>
                        <td>${day.date}</td>
                        <td>${Math.round(day.temp_max)}°C</td>
                        <td>${Math.round(day.temp_min)}°C</td>
                        <td>${day.humidity}%</td>
                        <td>${day.wind_speed} km/h</td>
                        <td>${day.weather_description}</td>
                    </tr>
                `;
            });
        }

        return `
<!DOCTYPE html>
<html>
<head>
    <title>Weather Report - ${weather.city}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            color: #1e293b;
            line-height: 1.6;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #3b82f6;
        }
        .header h1 {
            font-size: 28px;
            color: #3b82f6;
            margin-bottom: 5px;
        }
        .header p {
            color: #64748b;
            font-size: 14px;
        }
        .location {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        .location-info h2 {
            font-size: 24px;
            color: #0f172a;
            margin-bottom: 5px;
        }
        .location-info p {
            color: #64748b;
        }
        .current-weather {
            display: flex;
            align-items: center;
            gap: 20px;
        }
        .current-weather .temp {
            font-size: 48px;
            font-weight: 300;
            color: #0f172a;
        }
        .current-weather .desc {
            font-size: 16px;
            color: #64748b;
        }
        .section {
            margin-bottom: 30px;
        }
        .section h3 {
            font-size: 18px;
            color: #3b82f6;
            margin-bottom: 15px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e2e8f0;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
        }
        .stat-item {
            background: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
        }
        .stat-item .value {
            font-size: 24px;
            font-weight: 600;
            color: #0f172a;
        }
        .stat-item .label {
            font-size: 12px;
            color: #64748b;
            text-transform: uppercase;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e2e8f0;
        }
        th {
            background: #f8fafc;
            font-weight: 600;
            color: #0f172a;
        }
        .predictions {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
        }
        .prediction-item {
            background: #f0fdf4;
            padding: 15px;
            border-radius: 8px;
        }
        .prediction-item h4 {
            font-size: 14px;
            color: #64748b;
            margin-bottom: 10px;
        }
        .prediction-item .values {
            display: flex;
            justify-content: space-between;
        }
        .prediction-item .current {
            color: #3b82f6;
        }
        .prediction-item .predicted {
            color: #22c55e;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            color: #94a3b8;
            font-size: 12px;
        }
        @media print {
            body { padding: 20px; }
            .section { page-break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Weather Report</h1>
        <p>${date}</p>
    </div>

    <div class="location">
        <div class="location-info">
            <h2>${weather.city}, ${weather.country}</h2>
            <p>Lat: ${weather.latitude?.toFixed(4) || '--'}°N, Lon: ${weather.longitude?.toFixed(4) || '--'}°E</p>
        </div>
        <div class="current-weather">
            <div class="temp">${Math.round(weather.temperature)}°C</div>
            <div class="desc">
                <p>${weather.weather_main}</p>
                <p>Feels like ${Math.round(weather.feels_like)}°C</p>
            </div>
        </div>
    </div>

    <div class="section">
        <h3>Current Conditions</h3>
        <div class="stats-grid">
            <div class="stat-item">
                <div class="value">${weather.humidity}%</div>
                <div class="label">Humidity</div>
            </div>
            <div class="stat-item">
                <div class="value">${weather.wind_speed} km/h</div>
                <div class="label">Wind Speed</div>
            </div>
            <div class="stat-item">
                <div class="value">${weather.pressure} hPa</div>
                <div class="label">Pressure</div>
            </div>
            <div class="stat-item">
                <div class="value">${(weather.visibility / 1000).toFixed(1)} km</div>
                <div class="label">Visibility</div>
            </div>
            <div class="stat-item">
                <div class="value">${weather.cloud_percentage}%</div>
                <div class="label">Cloud Cover</div>
            </div>
            <div class="stat-item">
                <div class="value">${weather.aqi || '--'}</div>
                <div class="label">Air Quality</div>
            </div>
        </div>
    </div>

    ${predictions ? `
    <div class="section">
        <h3>Weather Predictions</h3>
        <div class="predictions">
            <div class="prediction-item">
                <h4>Temperature</h4>
                <div class="values">
                    <span class="current">Current: ${predictions.temperature?.current?.toFixed(1) || '--'}°C</span>
                    <span class="predicted">Predicted: ${predictions.temperature?.predicted?.toFixed(1) || '--'}°C</span>
                </div>
            </div>
            <div class="prediction-item">
                <h4>Humidity</h4>
                <div class="values">
                    <span class="current">Current: ${predictions.humidity?.current?.toFixed(0) || '--'}%</span>
                    <span class="predicted">Predicted: ${predictions.humidity?.predicted?.toFixed(0) || '--'}%</span>
                </div>
            </div>
        </div>
    </div>
    ` : ''}

    ${forecast && forecast.length > 0 ? `
    <div class="section">
        <h3>5-Day Forecast</h3>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Max Temp</th>
                    <th>Min Temp</th>
                    <th>Humidity</th>
                    <th>Wind</th>
                    <th>Condition</th>
                </tr>
            </thead>
            <tbody>
                ${forecastRows}
            </tbody>
        </table>
    </div>
    ` : ''}

    <div class="footer">
        <p>Generated by WeatherFlow Prediction System</p>
        <p>Data provided by OpenWeatherMap API</p>
    </div>
</body>
</html>
        `;
    }

    /**
     * Export forecast data as CSV
     */
    function exportCSV() {
        const state = window.WeatherApp?.getState();
        if (!state?.forecast || state.forecast.length === 0) {
            throw new Error('No forecast data available');
        }

        const forecast = state.forecast;
        const weather = state.currentWeather;

        // Create CSV content
        let csv = 'Weather Forecast Export\n';
        csv += `Location: ${weather?.city || 'Unknown'}, ${weather?.country || ''}\n`;
        csv += `Generated: ${new Date().toISOString()}\n\n`;

        // Headers
        csv += 'Date,Day,Max Temperature (°C),Min Temperature (°C),Humidity (%),Wind Speed (km/h),Weather Description\n';

        // Data rows
        forecast.forEach(day => {
            csv += `"${day.date}","${day.day}",${day.temp_max},${day.temp_min},${day.humidity},${day.wind_speed},"${day.weather_description}"\n`;
        });

        // Add current conditions
        csv += '\n\nCurrent Conditions\n';
        csv += `Temperature,${weather?.temperature || '--'}\n`;
        csv += `Feels Like,${weather?.feels_like || '--'}\n`;
        csv += `Humidity,${weather?.humidity || '--'}\n`;
        csv += `Pressure,${weather?.pressure || '--'}\n`;
        csv += `Wind Speed,${weather?.wind_speed || '--'}\n`;
        csv += `Cloud Cover,${weather?.cloud_percentage || '--'}\n`;
        csv += `Visibility,${weather?.visibility || '--'}\n`;

        // Download CSV
        downloadFile(csv, EXPORT_CONFIG.csv.filename, 'text/csv');
        showSuccess('CSV file downloaded');
    }

    /**
     * Export charts as PNG images
     */
    async function exportCharts() {
        const charts = window.WeatherCharts;
        if (!charts) {
            throw new Error('Charts not initialized');
        }

        // Get all chart canvases
        const chartIds = ['temperatureChart', 'humidityChart', 'pressureChart', 'windChart', 'comparisonChart'];
        const downloadedCharts = [];

        chartIds.forEach(id => {
            const canvas = document.getElementById(id);
            if (canvas) {
                const dataUrl = canvas.toDataURL('image/png');
                const chartName = id.replace('Chart', '');
                downloadedCharts.push({
                    name: chartName,
                    dataUrl: dataUrl
                });
            }
        });

        if (downloadedCharts.length === 0) {
            throw new Error('No charts available to export');
        }

        // Download each chart individually
        downloadedCharts.forEach(chart => {
            const link = document.createElement('a');
            link.download = `${chart.name}-${new Date().toISOString().split('T')[0]}.png`;
            link.href = chart.dataUrl;
            link.click();
        });

        showSuccess(`Downloaded ${downloadedCharts.length} chart images`);
    }

    /**
     * Download file helper
     */
    function downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Set button loading state
     */
    function setButtonLoading(button, isLoading) {
        const spinner = button.querySelector('.export-spinner');
        const title = button.querySelector('.export-title');

        if (isLoading) {
            button.disabled = true;
            button.style.opacity = '0.7';
            if (title) title.textContent = 'Exporting...';
        } else {
            button.disabled = false;
            button.style.opacity = '1';
            if (title) title.textContent = button.dataset.format === 'pdf' ? 'Export as PDF' :
                button.dataset.format === 'csv' ? 'Export as CSV' : 'Export Charts as PNG';
        }
    }

    /**
     * Show success notification
     */
    function showSuccess(message) {
        if (window.WeatherApp?.showSuccess) {
            window.WeatherApp.showSuccess(message);
        } else {
            alert(message);
        }
    }

    /**
     * Show error notification
     */
    function showError(message) {
        if (window.WeatherApp?.showError) {
            window.WeatherApp.showError(message);
        } else {
            alert(message);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose for external use
    window.ExportModule = {
        exportPDF,
        exportCSV,
        exportCharts
    };

})();
