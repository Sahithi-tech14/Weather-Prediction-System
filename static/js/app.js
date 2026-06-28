/**
 * Weather Prediction System - Main Application
 * Handles weather data fetching, UI updates, and user interactions
 */

(function() {
    'use strict';

    // Application State
    const WeatherApp = {
        currentWeather: null,
        predictions: null,
        forecast: null,
        favorites: [],
        history: [],
        theme: 'light',
        currentCity: null,
        isLoading: false,
        charts: null,
        map: null,
        marker: null
    };

    // API Endpoints
    const API = {
        weather: '/weather',
        forecast: '/forecast',
        predict: '/predict'
    };

    // DOM Elements Cache
    const DOM = {};

    // Weather icon mapping
    const WEATHER_ICONS = {
        '01d': 'https://openweathermap.org/img/wn/01d@2x.png',
        '01n': 'https://openweathermap.org/img/wn/01n@2x.png',
        '02d': 'https://openweathermap.org/img/wn/02d@2x.png',
        '02n': 'https://openweathermap.org/img/wn/02n@2x.png',
        '03d': 'https://openweathermap.org/img/wn/03d@2x.png',
        '03n': 'https://openweathermap.org/img/wn/03n@2x.png',
        '04d': 'https://openweathermap.org/img/wn/04d@2x.png',
        '04n': 'https://openweathermap.org/img/wn/04n@2x.png',
        '09d': 'https://openweathermap.org/img/wn/09d@2x.png',
        '09n': 'https://openweathermap.org/img/wn/09n@2x.png',
        '10d': 'https://openweathermap.org/img/wn/10d@2x.png',
        '10n': 'https://openweathermap.org/img/wn/10n@2x.png',
        '11d': 'https://openweathermap.org/img/wn/11d@2x.png',
        '11n': 'https://openweathermap.org/img/wn/11n@2x.png',
        '13d': 'https://openweathermap.org/img/wn/13d@2x.png',
        '13n': 'https://openweathermap.org/img/wn/13n@2x.png',
        '50d': 'https://openweathermap.org/img/wn/50d@2x.png',
        '50n': 'https://openweathermap.org/img/wn/50n@2x.png'
    };

    /**
     * Initialize the application
     */
    function init() {
        cacheDom();
        loadSavedData();
        setupEventListeners();
        updateDateDisplay();
        initMap();

        // Load default city if no city is set
        if (!WeatherApp.currentCity) {
            fetchWeather('London');
        } else {
            fetchWeather(WeatherApp.currentCity);
        }
    }

    /**
     * Initialize the Leaflet map
     */
    function initMap() {
        const mapContainer = document.getElementById('weatherMap');
        if (!mapContainer || typeof L === 'undefined') {
            console.warn('Leaflet not loaded or map container not found');
            return;
        }

        // Create map with default view
        WeatherApp.map = L.map('weatherMap', {
            center: [51.5074, -0.1278], // London default
            zoom: 10,
            scrollWheelZoom: true
        });

        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
        }).addTo(WeatherApp.map);

        // Create marker with weather icon
        const icon = L.divIcon({
            html: `
                <div style="
                    background: white;
                    padding: 8px;
                    border-radius: 50%;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                ">
                    <img src="https://openweathermap.org/img/wn/01d@2x.png" alt="weather" style="width: 40px; height: 40px;">
                </div>
            `,
            className: 'weather-marker',
            iconSize: [56, 56],
            iconAnchor: [28, 56]
        });

        WeatherApp.marker = L.marker([51.5074, -0.1278], { icon: icon }).addTo(WeatherApp.map);
    }

    /**
     * Update map location and marker
     */
    function updateMap(lat, lon, weatherIcon) {
        if (!WeatherApp.map || !WeatherApp.marker) return;

        const latNum = parseFloat(lat);
        const lonNum = parseFloat(lon);

        if (isNaN(latNum) || isNaN(lonNum)) return;

        // Update marker position
        WeatherApp.marker.setLatLng([latNum, lonNum]);

        // Update marker icon with current weather
        const iconCode = weatherIcon || '01d';
        const icon = L.divIcon({
            html: `
                <div style="
                    background: white;
                    padding: 8px;
                    border-radius: 50%;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                ">
                    <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="weather" style="width: 40px; height: 40px;">
                </div>
            `,
            className: 'weather-marker',
            iconSize: [56, 56],
            iconAnchor: [28, 56]
        });
        WeatherApp.marker.setIcon(icon);

        // Update map coordinates display
        const mapCoords = document.getElementById('mapCoords');
        if (mapCoords) {
            mapCoords.textContent = `${latNum.toFixed(4)}°N, ${lonNum.toFixed(4)}°E`;
        }

        // Fly to new location
        WeatherApp.map.flyTo([latNum, lonNum], 10, {
            duration: 1.5
        });
    }

    /**
     * Cache DOM elements for better performance
     */
    function cacheDom() {
        // Sidebar
        DOM.sidebar = document.getElementById('sidebar');
        DOM.sidebarToggle = document.getElementById('sidebarToggle');
        DOM.menuButton = document.getElementById('menuButton');
        DOM.favoritesList = document.getElementById('favoritesList');
        DOM.historyList = document.getElementById('historyList');
        DOM.themeToggle = document.getElementById('themeToggle');

        // Header
        DOM.searchForm = document.getElementById('searchForm');
        DOM.searchInput = document.getElementById('searchInput');
        DOM.searchSuggestions = document.getElementById('searchSuggestions');
        DOM.locationButton = document.getElementById('locationButton');

        // Error Alert
        DOM.errorAlert = document.getElementById('errorAlert');
        DOM.errorMessage = document.getElementById('errorMessage');
        DOM.errorClose = document.getElementById('errorClose');

        // Loading
        DOM.loadingOverlay = document.getElementById('loadingOverlay');

        // Current Weather
        DOM.cityName = document.getElementById('cityName');
        DOM.countryFlag = document.getElementById('countryFlag');
        DOM.displayDate = document.getElementById('displayDate');
        DOM.displayTime = document.getElementById('displayTime');
        DOM.weatherIconLarge = document.getElementById('weatherIconLarge');
        DOM.tempValue = document.getElementById('tempValue');
        DOM.feelsLike = document.getElementById('feelsLike');
        DOM.weatherMain = document.getElementById('weatherMain');
        DOM.weatherDesc = document.getElementById('weatherDesc');
        DOM.sunriseTime = document.getElementById('sunriseTime');
        DOM.sunsetTime = document.getElementById('sunsetTime');
        DOM.latitude = document.getElementById('latitude');
        DOM.longitude = document.getElementById('longitude');
        DOM.favoriteButton = document.getElementById('favoriteButton');

        // Stats
        DOM.humidityValue = document.getElementById('humidityValue');
        DOM.humidityPredicted = document.getElementById('humidityPredicted');
        DOM.humidityProgress = document.getElementById('humidityProgress');
        DOM.windValue = document.getElementById('windValue');
        DOM.windDirection = document.getElementById('windDirection');
        DOM.pressureValue = document.getElementById('pressureValue');
        DOM.pressureTrend = document.getElementById('pressureTrend');
        DOM.visibilityValue = document.getElementById('visibilityValue');
        DOM.cloudValue = document.getElementById('cloudValue');
        DOM.cloudProgress = document.getElementById('cloudProgress');
        DOM.aqiValue = document.getElementById('aqiValue');
        DOM.aqiLevel = document.getElementById('aqiLevel');

        // Predictions
        DOM.tempCurrent = document.getElementById('tempCurrent');
        DOM.tempPredicted = document.getElementById('tempPredicted');
        DOM.tempTrend = document.getElementById('tempTrend');
        DOM.tempConfidence = document.getElementById('tempConfidence');
        DOM.tempConfidenceValue = document.getElementById('tempConfidenceValue');
        DOM.humidityCurrent = document.getElementById('humidityCurrent');
        DOM.humidityPredValue = document.getElementById('humidityPredValue');
        DOM.humidityTrend = document.getElementById('humidityTrend');
        DOM.humidityConfidence = document.getElementById('humidityConfidence');
        DOM.humidityConfidenceValue = document.getElementById('humidityConfidenceValue');

        // Insights
        DOM.insightsList = document.getElementById('insightsList');

        // Forecast
        DOM.forecastGrid = document.getElementById('forecastGrid');

        // Modal
        DOM.modalOverlay = document.getElementById('modalOverlay');
        DOM.modalTitle = document.getElementById('modalTitle');
        DOM.modalMessage = document.getElementById('modalMessage');
        DOM.modalClose = document.getElementById('modalClose');
        DOM.modalCancel = document.getElementById('modalCancel');
        DOM.modalConfirm = document.getElementById('modalConfirm');

        // Date
        DOM.currentDate = document.getElementById('currentDate');
    }

    /**
     * Load saved data from localStorage
     */
    function loadSavedData() {
        try {
            const savedTheme = localStorage.getItem('weather_theme');
            if (savedTheme) {
                WeatherApp.theme = savedTheme;
                applyTheme(savedTheme);
            }

            const savedFavorites = localStorage.getItem('weather_favorites');
            if (savedFavorites) {
                WeatherApp.favorites = JSON.parse(savedFavorites);
                renderFavorites();
            }

            const savedHistory = localStorage.getItem('weather_history');
            if (savedHistory) {
                WeatherApp.history = JSON.parse(savedHistory);
                renderHistory();
            }

            const savedCity = localStorage.getItem('weather_city');
            if (savedCity) {
                WeatherApp.currentCity = savedCity;
            }
        } catch (error) {
            console.error('Error loading saved data:', error);
        }
    }

    /**
     * Setup all event listeners
     */
    function setupEventListeners() {
        // Sidebar toggle
        DOM.sidebarToggle.addEventListener('click', toggleSidebar);
        DOM.menuButton.addEventListener('click', toggleSidebarMobile);

        // Theme toggle
        DOM.themeToggle.addEventListener('click', toggleTheme);

        // Search
        DOM.searchForm.addEventListener('submit', handleSearch);
        DOM.searchInput.addEventListener('input', debounce(handleSearchInput, 300));
        DOM.searchInput.addEventListener('focus', () => {
            if (DOM.searchInput.value.trim()) {
                DOM.searchSuggestions.classList.add('active');
            }
        });

        // Close search suggestions on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                DOM.searchSuggestions.classList.remove('active');
            }
        });

        // Location button
        DOM.locationButton.addEventListener('click', handleGeolocation);

        // Favorite button
        DOM.favoriteButton.addEventListener('click', toggleFavorite);

        // Error close
        DOM.errorClose.addEventListener('click', hideError);

        // Modal
        DOM.modalClose.addEventListener('click', hideModal);
        DOM.modalCancel.addEventListener('click', hideModal);
        DOM.modalOverlay.addEventListener('click', (e) => {
            if (e.target === DOM.modalOverlay) {
                hideModal();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', handleKeydown);

        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', handleNavigation);
        });

        // Window resize
        window.addEventListener('resize', debounce(handleResize, 250));
    }

    /**
     * Fetch weather data for a city
     */
    async function fetchWeather(city) {
        showLoading();
        hideError();

        try {
            // Fetch current weather
            const weatherResponse = await fetch(`${API.weather}?city=${encodeURIComponent(city)}`);
            const weatherData = await weatherResponse.json();

            if (!weatherData.success) {
                throw new Error(weatherData.error || 'Failed to fetch weather data');
            }

            WeatherApp.currentWeather = weatherData.data;
            WeatherApp.currentCity = weatherData.data.city;

            // Save current city
            localStorage.setItem('weather_city', weatherData.data.city);
            addToHistory(weatherData.data.city);

            // Update UI
            updateWeatherUI();

            // Fetch forecast
            fetchForecast(city);

            // Fetch predictions
            fetchPredictions(city);

        } catch (error) {
            console.error('Error fetching weather:', error);
            showError(error.message);
        } finally {
            hideLoading();
        }
    }

    /**
     * Fetch weather by coordinates
     */
    async function fetchWeatherByCoords(lat, lon) {
        showLoading();
        hideError();

        try {
            const weatherResponse = await fetch(`${API.weather}?lat=${lat}&lon=${lon}`);
            const weatherData = await weatherResponse.json();

            if (!weatherData.success) {
                throw new Error(weatherData.error || 'Failed to fetch weather data');
            }

            WeatherApp.currentWeather = weatherData.data;
            WeatherApp.currentCity = weatherData.data.city;

            localStorage.setItem('weather_city', weatherData.data.city);
            addToHistory(weatherData.data.city);

            updateWeatherUI();
            fetchForecast(null, lat, lon);
            fetchPredictions(null, lat, lon);

        } catch (error) {
            console.error('Error fetching weather by coords:', error);
            showError(error.message);
        } finally {
            hideLoading();
        }
    }

    /**
     * Fetch 5-day forecast
     */
    async function fetchForecast(city, lat = null, lon = null) {
        try {
            let url = API.forecast;
            if (city) {
                url += `?city=${encodeURIComponent(city)}`;
            } else if (lat && lon) {
                url += `?lat=${lat}&lon=${lon}`;
            } else {
                return;
            }

            const response = await fetch(url);
            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Failed to fetch forecast');
            }

            WeatherApp.forecast = data.forecasts;
            updateForecastUI();

        } catch (error) {
            console.error('Error fetching forecast:', error);
        }
    }

    /**
     * Fetch weather predictions
     */
    async function fetchPredictions(city, lat = null, lon = null) {
        try {
            let url = API.predict;
            if (city) {
                url += `?city=${encodeURIComponent(city)}`;
            } else if (lat && lon) {
                url += `?lat=${lat}&lon=${lon}`;
            } else {
                return;
            }

            const response = await fetch(url);
            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Failed to fetch predictions');
            }

            WeatherApp.predictions = data.predictions;

            updatePredictionsUI(data.predictions);
            updateInsightsUI(data.insights);
            updateCharts(data.trend_data, data.predictions);

        } catch (error) {
            console.error('Error fetching predictions:', error);
        }
    }

    /**
     * Update current weather UI
     */
    function updateWeatherUI() {
        if (!WeatherApp.currentWeather) return;

        const data = WeatherApp.currentWeather;

        // Location
        DOM.cityName.textContent = data.city || 'Unknown';
        DOM.countryFlag.textContent = data.country || '';

        // Date/Time
        DOM.displayDate.textContent = data.date || new Date().toLocaleDateString();
        DOM.displayTime.textContent = data.time || new Date().toLocaleTimeString();

        // Temperature
        DOM.tempValue.textContent = Math.round(data.temperature);
        DOM.feelsLike.textContent = `Feels like ${Math.round(data.feels_like)}°C`;

        // Weather icon
        const iconCode = data.weather_icon || '01d';
        DOM.weatherIconLarge.src = WEATHER_ICONS[iconCode] || WEATHER_ICONS['01d'];
        DOM.weatherIconLarge.alt = data.weather_description || 'Weather';

        // Weather description
        DOM.weatherMain.textContent = data.weather_main || 'Unknown';
        DOM.weatherDesc.textContent = data.weather_description || '';

        // Sun times
        DOM.sunriseTime.textContent = data.sunrise || '--:--';
        DOM.sunsetTime.textContent = data.sunset || '--:--';

        // Coordinates
        DOM.latitude.textContent = data.latitude?.toFixed(2) || '--';
        DOM.longitude.textContent = data.longitude?.toFixed(2) || '--';

        // Stats
        DOM.humidityValue.textContent = data.humidity || '--';
        animateProgress(DOM.humidityProgress, data.humidity || 0);

        DOM.windValue.textContent = data.wind_speed || '--';
        DOM.windDirection.textContent = getWindDirection(data.wind_direction);

        DOM.pressureValue.textContent = data.pressure || '--';

        DOM.visibilityValue.textContent = (data.visibility / 1000).toFixed(1) || '--';

        DOM.cloudValue.textContent = data.cloud_percentage || '--';
        animateProgress(DOM.cloudProgress, data.cloud_percentage || 0);

        // AQI
        DOM.aqiValue.textContent = data.aqi || '--';
        DOM.aqiLevel.textContent = data.aqi_level || 'Unknown';

        // Update favorite button state
        updateFavoriteButtonState();

        // Update map location
        updateMap(data.latitude, data.longitude, data.weather_icon);

        // Animate stats cards
        animateStatsCards();
    }

    /**
     * Update forecast UI
     */
    function updateForecastUI() {
        if (!WeatherApp.forecast) return;

        DOM.forecastGrid.innerHTML = '';

        WeatherApp.forecast.forEach((day, index) => {
            const card = document.createElement('div');
            card.className = 'forecast-card glass-card animated-card';
            card.style.animationDelay = `${index * 0.1}s`;

            const iconCode = day.weather_icon || '01d';
            const iconUrl = WEATHER_ICONS[iconCode] || WEATHER_ICONS['01d'];

            card.innerHTML = `
                <div class="forecast-date">${day.date}</div>
                <div class="forecast-day">${day.day}</div>
                <img class="forecast-icon" src="${iconUrl}" alt="${day.weather_description}">
                <div class="forecast-temps">
                    <span class="forecast-temp-max">${Math.round(day.temp_max)}°</span>
                    <span class="forecast-temp-min">${Math.round(day.temp_min)}°</span>
                </div>
                <div class="forecast-details">
                    <span>Humidity: ${day.humidity}%</span>
                    <span>Wind: ${day.wind_speed} km/h</span>
                    <span>${day.weather_description}</span>
                </div>
            `;

            DOM.forecastGrid.appendChild(card);
        });
    }

    /**
     * Update predictions UI
     */
    function updatePredictionsUI(predictions) {
        if (!predictions) return;

        const temp = predictions.temperature || {};
        const humidity = predictions.humidity || {};
        const pressure = predictions.pressure || {};
        const wind = predictions.wind || {};

        // Temperature prediction
        DOM.tempCurrent.textContent = temp.current?.toFixed(1) || '--';
        DOM.tempPredicted.textContent = temp.predicted?.toFixed(1) || '--';
        DOM.tempTrend.textContent = temp.trend || 'Unknown';
        DOM.tempTrend.className = `trend-value ${(temp.trend || '').toLowerCase()}`;
        animateProgress(DOM.tempConfidence, temp.confidence || 0);
        DOM.tempConfidenceValue.textContent = `${temp.confidence?.toFixed(0) || 0}%`;

        // Update humidity prediction
        DOM.humidityCurrent.textContent = humidity.current?.toFixed(1) || '--';
        DOM.humidityPredicted.textContent = `${humidity.predicted?.toFixed(1) || '--'}%`;
        DOM.humidityPredValue.textContent = humidity.predicted?.toFixed(1) || '--';
        DOM.humidityTrend.textContent = humidity.trend || 'Unknown';
        DOM.humidityTrend.className = `trend-value ${(humidity.trend || '').toLowerCase()}`;
        animateProgress(DOM.humidityConfidence, humidity.confidence || 0);
        DOM.humidityConfidenceValue.textContent = `${humidity.confidence?.toFixed(0) || 0}%`;

        // Update pressure trend
        DOM.pressureTrend.textContent = pressure.trend || 'Unknown';

        // Update wind prediction
        DOM.windDirection.textContent = `${getWindDirection(WeatherApp.currentWeather?.wind_direction)} ${wind.trend || ''}`;
    }

    /**
     * Update insights UI
     */
    function updateInsightsUI(insights) {
        if (!insights || !Array.isArray(insights)) return;

        DOM.insightsList.innerHTML = '';

        insights.forEach(insight => {
            const li = document.createElement('li');
            li.className = 'insight-item';
            li.textContent = insight;
            DOM.insightsList.appendChild(li);
        });
    }

    /**
     * Update charts
     */
    function updateCharts(trendData, predictions) {
        if (window.WeatherCharts) {
            window.WeatherCharts.updateAll(trendData, predictions);
        }
    }

    /**
     * Animate progress bar
     */
    function animateProgress(element, value) {
        setTimeout(() => {
            element.style.width = `${Math.min(100, Math.max(0, value))}%`;
        }, 100);
    }

    /**
     * Animate stats cards
     */
    function animateStatsCards() {
        // Cards are animated via CSS with animation-delay
    }

    /**
     * Get wind direction from degrees
     */
    function getWindDirection(degrees) {
        if (degrees === null || degrees === undefined) return '--';
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const index = Math.round(degrees / 45) % 8;
        return directions[index];
    }

    /**
     * Handle search form submission
     */
    function handleSearch(e) {
        e.preventDefault();
        const query = DOM.searchInput.value.trim();

        if (!query) {
            showError('Please enter a city name or ZIP code');
            return;
        }

        // Check if it's a ZIP code (numbers only or with country code)
        if (/^\d+$/.test(query) || /^\d+,\s*[a-zA-Z]{2}$/.test(query)) {
            fetchWeather(query);
        } else {
            fetchWeather(query);
        }

        DOM.searchSuggestions.classList.remove('active');
    }

    /**
     * Handle search input
     */
    function handleSearchInput() {
        const query = DOM.searchInput.value.trim();
        DOM.searchSuggestions.classList.remove('active');

        // Show recent searches as suggestions
        if (query.length > 0) {
            const suggestions = WeatherApp.history
                .filter(h => h.city.toLowerCase().includes(query.toLowerCase()))
                .slice(0, 5);

            if (suggestions.length > 0) {
                DOM.searchSuggestions.innerHTML = suggestions.map(s => `
                    <div class="suggestion-item" data-city="${escapeHtml(s.city)}">${escapeHtml(s.city)}</div>
                `).join('');

                DOM.searchSuggestions.querySelectorAll('.suggestion-item').forEach(item => {
                    item.addEventListener('click', () => {
                        DOM.searchInput.value = item.dataset.city;
                        DOM.searchSuggestions.classList.remove('active');
                        fetchWeather(item.dataset.city);
                    });
                });

                DOM.searchSuggestions.classList.add('active');
            }
        }
    }

    /**
     * Handle geolocation
     */
    function handleGeolocation() {
        if (!navigator.geolocation) {
            showError('Geolocation is not supported by your browser');
            return;
        }

        showLoading();

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetchWeatherByCoords(latitude, longitude);
            },
            (error) => {
                hideLoading();
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        showError('Location permission denied. Please allow access to your location.');
                        break;
                    case error.POSITION_UNAVAILABLE:
                        showError('Location information unavailable');
                        break;
                    case error.TIMEOUT:
                        showError('Location request timed out');
                        break;
                    default:
                        showError('An unknown error occurred while getting your location');
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    }

    /**
     * Toggle sidebar
     */
    function toggleSidebar() {
        DOM.sidebar.classList.toggle('collapsed');
    }

    /**
     * Toggle sidebar on mobile
     */
    function toggleSidebarMobile() {
        DOM.sidebar.classList.toggle('open');
    }

    /**
     * Toggle theme
     */
    function toggleTheme() {
        WeatherApp.theme = WeatherApp.theme === 'light' ? 'dark' : 'light';
        applyTheme(WeatherApp.theme);
        localStorage.setItem('weather_theme', WeatherApp.theme);
    }

    /**
     * Apply theme
     */
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
    }

    /**
     * Toggle favorite
     */
    function toggleFavorite() {
        if (!WeatherApp.currentCity) return;

        const city = WeatherApp.currentCity;
        const index = WeatherApp.favorites.findIndex(f => f.city === city);

        if (index > -1) {
            WeatherApp.favorites.splice(index, 1);
        } else {
            WeatherApp.favorites.unshift({
                city: city,
                country: WeatherApp.currentWeather?.country || '',
                addedAt: new Date().toISOString()
            });
            // Keep max 10 favorites
            if (WeatherApp.favorites.length > 10) {
                WeatherApp.favorites.pop();
            }
        }

        localStorage.setItem('weather_favorites', JSON.stringify(WeatherApp.favorites));
        renderFavorites();
        updateFavoriteButtonState();
    }

    /**
     * Update favorite button state
     */
    function updateFavoriteButtonState() {
        const city = WeatherApp.currentCity;
        const isFavorite = WeatherApp.favorites.some(f => f.city === city);

        if (isFavorite) {
            DOM.favoriteButton.classList.add('active');
        } else {
            DOM.favoriteButton.classList.remove('active');
        }
    }

    /**
     * Render favorites list
     */
    function renderFavorites() {
        if (WeatherApp.favorites.length === 0) {
            DOM.favoritesList.innerHTML = '<li class="empty-message">No favorites yet</li>';
            return;
        }

        DOM.favoritesList.innerHTML = WeatherApp.favorites.map(f => `
            <li data-city="${escapeHtml(f.city)}">
                <span class="favorite-item-name">${escapeHtml(f.city)}</span>
                <button class="favorite-item-remove" aria-label="Remove from favorites">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 6L6 18M6 6l12 12"/>
                    </svg>
                </button>
            </li>
        `).join('');

        // Add click listeners
        DOM.favoritesList.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', (e) => {
                if (!e.target.closest('.favorite-item-remove')) {
                    fetchWeather(li.dataset.city);
                    DOM.sidebar.classList.remove('open');
                }
            });

            li.querySelector('.favorite-item-remove')?.addEventListener('click', (e) => {
                e.stopPropagation();
                removeFromFavorites(li.dataset.city);
            });
        });
    }

    /**
     * Remove from favorites
     */
    function removeFromFavorites(city) {
        WeatherApp.favorites = WeatherApp.favorites.filter(f => f.city !== city);
        localStorage.setItem('weather_favorites', JSON.stringify(WeatherApp.favorites));
        renderFavorites();
        updateFavoriteButtonState();
    }

    /**
     * Add to history
     */
    function addToHistory(city) {
        // Remove if exists
        WeatherApp.history = WeatherApp.history.filter(h => h.city !== city);

        // Add to beginning
        WeatherApp.history.unshift({
            city: city,
            searchedAt: new Date().toISOString()
        });

        // Keep max 10 history items
        if (WeatherApp.history.length > 10) {
            WeatherApp.history = WeatherApp.history.slice(0, 10);
        }

        localStorage.setItem('weather_history', JSON.stringify(WeatherApp.history));
        renderHistory();
    }

    /**
     * Render history list
     */
    function renderHistory() {
        if (WeatherApp.history.length === 0) {
            DOM.historyList.innerHTML = '<li class="empty-message">No recent searches</li>';
            return;
        }

        DOM.historyList.innerHTML = WeatherApp.history.map(h => `
            <li data-city="${escapeHtml(h.city)}">
                <span class="history-item-name">${escapeHtml(h.city)}</span>
                <button class="history-item-remove" aria-label="Remove from history">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 6L6 18M6 6l12 12"/>
                    </svg>
                </button>
            </li>
        `).join('');

        // Add click listeners
        DOM.historyList.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', (e) => {
                if (!e.target.closest('.history-item-remove')) {
                    fetchWeather(li.dataset.city);
                    DOM.sidebar.classList.remove('open');
                }
            });

            li.querySelector('.history-item-remove')?.addEventListener('click', (e) => {
                e.stopPropagation();
                removeFromHistory(li.dataset.city);
            });
        });
    }

    /**
     * Remove from history
     */
    function removeFromHistory(city) {
        WeatherApp.history = WeatherApp.history.filter(h => h.city !== city);
        localStorage.setItem('weather_history', JSON.stringify(WeatherApp.history));
        renderHistory();
    }

    /**
     * Show loading overlay
     */
    function showLoading() {
        WeatherApp.isLoading = true;
        DOM.loadingOverlay.classList.add('visible');
    }

    /**
     * Hide loading overlay
     */
    function hideLoading() {
        WeatherApp.isLoading = false;
        DOM.loadingOverlay.classList.remove('visible');
    }

    /**
     * Show error message
     */
    function showError(message) {
        DOM.errorMessage.textContent = message;
        DOM.errorAlert.classList.add('visible');
    }

    /**
     * Show success message (using error alert with different styling)
     */
    function showSuccess(message) {
        DOM.errorMessage.textContent = message;
        DOM.errorAlert.classList.add('visible');
        DOM.errorAlert.style.background = 'rgba(34, 197, 94, 0.15)';
        DOM.errorAlert.style.borderColor = 'var(--success-500)';
        // Reset after 3 seconds
        setTimeout(() => {
            hideError();
            DOM.errorAlert.style.background = '';
            DOM.errorAlert.style.borderColor = '';
        }, 3000);
    }

    /**
     * Hide error message
     */
    function hideError() {
        DOM.errorAlert.classList.remove('visible');
    }

    /**
     * Show modal
     */
    function showModal(title, message, onConfirm) {
        DOM.modalTitle.textContent = title;
        DOM.modalMessage.textContent = message;
        DOM.modalOverlay.classList.add('visible');

        // Setup confirm action
        const confirmHandler = () => {
            hideModal();
            if (typeof onConfirm === 'function') {
                onConfirm();
            }
        };

        DOM.modalConfirm.replaceWith(DOM.modalConfirm.cloneNode(true));
        DOM.modalConfirm = document.getElementById('modalConfirm');
        DOM.modalConfirm.addEventListener('click', confirmHandler);
    }

    /**
     * Hide modal
     */
    function hideModal() {
        DOM.modalOverlay.classList.remove('visible');
    }

    /**
     * Handle navigation
     */
    function handleNavigation(e) {
        e.preventDefault();
        const section = e.currentTarget.dataset.section;

        // Update active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        e.currentTarget.closest('.nav-item').classList.add('active');

        // Scroll to section (if exists)
        const targetSection = document.querySelector(`.${section}-section`);
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }

        // Close mobile sidebar
        DOM.sidebar.classList.remove('open');
    }

    /**
     * Handle keyboard navigation
     */
    function handleKeydown(e) {
        // Escape key
        if (e.key === 'Escape') {
            if (DOM.modalOverlay.classList.contains('visible')) {
                hideModal();
            } else if (DOM.errorAlert.classList.contains('visible')) {
                hideError();
            } else if (DOM.searchSuggestions.classList.contains('active')) {
                DOM.searchSuggestions.classList.remove('active');
            } else if (DOM.sidebar.classList.contains('open')) {
                DOM.sidebar.classList.remove('open');
            }
        }
    }

    /**
     * Handle window resize
     */
    function handleResize() {
        if (window.innerWidth > 1024) {
            DOM.sidebar.classList.remove('open');
        }
    }

    /**
     * Update date display
     */
    function updateDateDisplay() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        DOM.currentDate.textContent = now.toLocaleDateString('en-US', options);
    }

    /**
     * Escape HTML to prevent XSS
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Debounce function
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Initialize application when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose some functions for external use
    window.WeatherApp = {
        fetchWeather,
        fetchWeatherByCoords,
        fetchForecast,
        fetchPredictions,
        getState: () => WeatherApp,
        renderFavorites,
        renderHistory,
        showError,
        showSuccess,
        favorites: WeatherApp.favorites,
        history: WeatherApp.history
    };

})();
