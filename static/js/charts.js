/**
 * Weather Prediction System - Charts Module
 * Handles all Chart.js visualizations
 */

(function() {
    'use strict';

    // Chart instances
    let temperatureChart = null;
    let humidityChart = null;
    let pressureChart = null;
    let windChart = null;
    let comparisonChart = null;

    // Color schemes for charts
    const COLORS = {
        light: {
            primary: {
                bg: 'rgba(59, 130, 246, 0.15)',
                border: 'rgba(59, 130, 246, 1)',
                gradient: ['#3B82F6', '#1D4ED8']
            },
            secondary: {
                bg: 'rgba(34, 197, 94, 0.15)',
                border: 'rgba(34, 197, 94, 1)',
                gradient: ['#22C55E', '#15803D']
            },
            accent: {
                bg: 'rgba(234, 179, 8, 0.15)',
                border: 'rgba(234, 179, 8, 1)',
                gradient: ['#EAB308', '#A16207']
            },
            error: {
                bg: 'rgba(239, 68, 68, 0.15)',
                border: 'rgba(239, 68, 68, 1)',
                gradient: ['#EF4444', '#DC2626']
            },
            text: '#1e293b',
            grid: 'rgba(148, 163, 184, 0.2)'
        },
        dark: {
            primary: {
                bg: 'rgba(59, 130, 246, 0.2)',
                border: 'rgba(59, 130, 246, 1)',
                gradient: ['#60A5FA', '#3B82F6']
            },
            secondary: {
                bg: 'rgba(34, 197, 94, 0.2)',
                border: 'rgba(34, 197, 94, 1)',
                gradient: ['#4ADE80', '#22C55E']
            },
            accent: {
                bg: 'rgba(234, 179, 8, 0.2)',
                border: 'rgba(234, 179, 8, 1)',
                gradient: ['#FACC15', '#EAB308']
            },
            error: {
                bg: 'rgba(239, 68, 68, 0.2)',
                border: 'rgba(239, 68, 68, 1)',
                gradient: ['#F87171', '#EF4444']
            },
            text: '#f1f5f9',
            grid: 'rgba(71, 85, 105, 0.3)'
        }
    };

    // Get current theme
    function getCurrentColors() {
        const theme = document.documentElement.getAttribute('data-theme') || 'light';
        return COLORS[theme];
    }

    // Generic chart configuration
    function getChartConfig() {
        const colors = getCurrentColors();
        return {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 750,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.parsed.y}${context.dataset.unit || ''}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: colors.text,
                        font: {
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: colors.grid,
                        drawBorder: false
                    },
                    ticks: {
                        color: colors.text,
                        font: {
                            size: 11
                        }
                    }
                }
            }
        };
    }

    // Initialize all charts
    function initCharts() {
        initTemperatureChart();
        initHumidityChart();
        initPressureChart();
        initWindChart();
        initComparisonChart();
    }

    // Create gradient
    function createGradient(ctx, startColor, endColor, height) {
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, startColor);
        gradient.addColorStop(1, endColor);
        return gradient;
    }

    // Temperature Chart (Line)
    function initTemperatureChart() {
        const ctx = document.getElementById('temperatureChart');
        if (!ctx) return;

        const colors = getCurrentColors();
        const chartCtx = ctx.getContext('2d');
        const gradient = createGradient(chartCtx, colors.primary.bg, 'transparent', 250);

        temperatureChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Temperature',
                    data: [],
                    borderColor: colors.primary.border,
                    backgroundColor: gradient,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: colors.primary.border,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 6,
                    unit: '°C'
                }]
            },
            options: {
                ...getChartConfig(),
                plugins: {
                    ...getChartConfig().plugins,
                    tooltip: {
                        ...getChartConfig().plugins.tooltip,
                        callbacks: {
                            label: function(context) {
                                return `Temperature: ${context.parsed.y.toFixed(1)}°C`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Humidity Chart (Bar)
    function initHumidityChart() {
        const ctx = document.getElementById('humidityChart');
        if (!ctx) return;

        const colors = getCurrentColors();
        const chartCtx = ctx.getContext('2d');

        humidityChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Humidity',
                    data: [],
                    backgroundColor: colors.secondary.bg,
                    borderColor: colors.secondary.border,
                    borderWidth: 1,
                    borderRadius: 6,
                    unit: '%'
                }]
            },
            options: {
                ...getChartConfig(),
                plugins: {
                    ...getChartConfig().plugins,
                    tooltip: {
                        ...getChartConfig().plugins.tooltip,
                        callbacks: {
                            label: function(context) {
                                return `Humidity: ${context.parsed.y}%`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Pressure Chart (Line)
    function initPressureChart() {
        const ctx = document.getElementById('pressureChart');
        if (!ctx) return;

        const colors = getCurrentColors();

        pressureChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Pressure',
                    data: [],
                    borderColor: colors.accent.border,
                    backgroundColor: colors.accent.bg,
                    borderWidth: 2,
                    fill: false,
                    tension: 0.3,
                    pointRadius: 3,
                    pointBackgroundColor: colors.accent.border,
                    unit: 'hPa'
                }]
            },
            options: {
                ...getChartConfig(),
                plugins: {
                    ...getChartConfig().plugins,
                    tooltip: {
                        ...getChartConfig().plugins.tooltip,
                        callbacks: {
                            label: function(context) {
                                return `Pressure: ${context.parsed.y} hPa`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Wind Chart (Bar)
    function initWindChart() {
        const ctx = document.getElementById('windChart');
        if (!ctx) return;

        const colors = getCurrentColors();
        const chartCtx = ctx.getContext('2d');

        windChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Wind Speed',
                    data: [],
                    backgroundColor: colors.error.bg,
                    borderColor: colors.error.border,
                    borderWidth: 1,
                    borderRadius: 6,
                    unit: 'km/h'
                }]
            },
            options: {
                ...getChartConfig(),
                plugins: {
                    ...getChartConfig().plugins,
                    tooltip: {
                        ...getChartConfig().plugins.tooltip,
                        callbacks: {
                            label: function(context) {
                                return `Wind Speed: ${context.parsed.y.toFixed(1)} km/h`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Comparison Chart (Current vs Predicted)
    function initComparisonChart() {
        const ctx = document.getElementById('comparisonChart');
        if (!ctx) return;

        const colors = getCurrentColors();

        comparisonChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Current',
                        data: [],
                        borderColor: colors.primary.border,
                        backgroundColor: colors.primary.bg,
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: colors.primary.border
                    },
                    {
                        label: 'Predicted',
                        data: [],
                        borderColor: colors.secondary.border,
                        backgroundColor: colors.secondary.bg,
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: colors.secondary.border
                    }
                ]
            },
            options: {
                ...getChartConfig(),
                plugins: {
                    ...getChartConfig().plugins,
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            color: colors.text,
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        ...getChartConfig().plugins.tooltip,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}°C`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Update all charts with new data
    function updateAll(trendData, predictions) {
        if (!trendData) return;

        const temperatures = trendData.temperatures || [];
        const humidity = trendData.humidity || [];
        const pressure = trendData.pressure || [];
        const wind = trendData.wind || [];

        // Generate labels (time intervals)
        const labels = temperatures.map((_, i) => {
            const hourOffset = i * 3; // 3-hour intervals
            return hourOffset < 24 ? `${hourOffset}h` : `${hourOffset}`;
        });

        // Update Temperature Chart
        updateChart(temperatureChart, labels, temperatures);

        // Update Humidity Chart
        updateChart(humidityChart, labels.slice(0, humidity.length), humidity);

        // Update Pressure Chart
        updateChart(pressureChart, labels.slice(0, pressure.length), pressure);

        // Update Wind Chart
        updateChart(windChart, labels.slice(0, wind.length), wind);

        // Update Comparison Chart
        if (predictions && predictions.temperature) {
            const tempPred = predictions.temperature;
            const currentTemps = temperatures.slice(0, Math.floor(temperatures.length / 2));
            const predictedTemps = currentTemps.map(t => tempPred.predicted);
            predictedTemps.push(tempPred.predicted);

            updateChart(comparisonChart, labels.slice(0, currentTemps.length + 1), [
                [...currentTemps, tempPred.current],
                predictedTemps
            ], true);
        }
    }

    // Helper to update a single chart
    function updateChart(chart, labels, data, isMultiDataset = false) {
        if (!chart) return;

        if (isMultiDataset) {
            chart.data.labels = labels;
            chart.data.datasets[0].data = data[0] || [];
            chart.data.datasets[1].data = data[1] || [];
        } else {
            chart.data.labels = labels;
            chart.data.datasets[0].data = data;
        }

        chart.update('active');
    }

    // Update chart colors based on theme
    function updateChartColors() {
        const colors = getCurrentColors();

        // Update each chart's colors
        if (temperatureChart) {
            const ctx = temperatureChart.ctx.getContext('2d');
            const gradient = createGradient(ctx, colors.primary.bg, 'transparent', 250);
            temperatureChart.data.datasets[0].borderColor = colors.primary.border;
            temperatureChart.data.datasets[0].backgroundColor = gradient;
            temperatureChart.data.datasets[0].pointBackgroundColor = colors.primary.border;
            temperatureChart.options.scales.x.ticks.color = colors.text;
            temperatureChart.options.scales.y.ticks.color = colors.text;
            temperatureChart.options.scales.y.grid.color = colors.grid;
            temperatureChart.update();
        }

        if (humidityChart) {
            humidityChart.data.datasets[0].borderColor = colors.secondary.border;
            humidityChart.data.datasets[0].backgroundColor = colors.secondary.bg;
            humidityChart.options.scales.x.ticks.color = colors.text;
            humidityChart.options.scales.y.ticks.color = colors.text;
            humidityChart.options.scales.y.grid.color = colors.grid;
            humidityChart.update();
        }

        if (pressureChart) {
            pressureChart.data.datasets[0].borderColor = colors.accent.border;
            pressureChart.data.datasets[0].backgroundColor = colors.accent.bg;
            pressureChart.data.datasets[0].pointBackgroundColor = colors.accent.border;
            pressureChart.options.scales.x.ticks.color = colors.text;
            pressureChart.options.scales.y.ticks.color = colors.text;
            pressureChart.options.scales.y.grid.color = colors.grid;
            pressureChart.update();
        }

        if (windChart) {
            windChart.data.datasets[0].borderColor = colors.error.border;
            windChart.data.datasets[0].backgroundColor = colors.error.bg;
            windChart.options.scales.x.ticks.color = colors.text;
            windChart.options.scales.y.ticks.color = colors.text;
            windChart.options.scales.y.grid.color = colors.grid;
            windChart.update();
        }

        if (comparisonChart) {
            comparisonChart.data.datasets[0].borderColor = colors.primary.border;
            comparisonChart.data.datasets[0].backgroundColor = colors.primary.bg;
            comparisonChart.data.datasets[0].pointBackgroundColor = colors.primary.border;
            comparisonChart.data.datasets[1].borderColor = colors.secondary.border;
            comparisonChart.data.datasets[1].backgroundColor = colors.secondary.bg;
            comparisonChart.data.datasets[1].pointBackgroundColor = colors.secondary.border;
            comparisonChart.options.plugins.legend.labels.color = colors.text;
            comparisonChart.options.scales.x.ticks.color = colors.text;
            comparisonChart.options.scales.y.ticks.color = colors.text;
            comparisonChart.options.scales.y.grid.color = colors.grid;
            comparisonChart.update();
        }
    }

    // Watch for theme changes
    function observeThemeChanges() {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'data-theme') {
                    updateChartColors();
                }
            });
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            initCharts();
            observeThemeChanges();
        });
    } else {
        initCharts();
        observeThemeChanges();
    }

    // Expose functions globally
    window.WeatherCharts = {
        updateAll,
        updateChartColors
    };

})();
