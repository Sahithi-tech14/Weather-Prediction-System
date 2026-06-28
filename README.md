# Weather Prediction System

A professional weather prediction system that provides real-time weather information along with predicted weather trends using Python algorithms. Features a modern SaaS-style dashboard with glassmorphism design, interactive charts, responsive layout, and an intuitive user experience.

![Weather Dashboard](screenshots/dashboard.png)

## Features

### Dashboard
- Real-time weather data display
- Current temperature with feels-like temperature
- 5-day weather forecast with animated cards
- Air Quality Index (AQI) display
- UV Index and visibility information
- Sunrise and sunset times
- Geolocation support

### Weather Predictions
- Temperature prediction using Moving Average and Linear Regression
- Humidity prediction with trend analysis
- Pressure and wind predictions
- Confidence percentage for all predictions
- Smart weather insights generation

### Data Visualization
- Temperature trend line chart
- Humidity bar chart
- Pressure trend line chart
- Wind speed bar chart
- Current vs Predicted temperature comparison chart
- Smooth animations and transitions

### User Experience
- Dark/Light theme toggle with smooth transitions
- Glassmorphism design with gradient backgrounds
- Responsive sidebar navigation
- Search by city name or ZIP code
- Geolocation support for current location
- Favorites management with localStorage persistence
- Search history tracking
- Skeleton loading animations
- Professional error handling

## Technologies Used

### Frontend
- **HTML5** - Semantic markup and accessibility
- **CSS3** - Modern styling with CSS Grid, Flexbox, custom properties, glassmorphism
- **Vanilla JavaScript** - No framework dependencies
- **Chart.js 4.4.1** - Interactive data visualization
- **LocalStorage** - Client-side data persistence

### Backend
- **Python 3** - Server-side programming
- **Flask 3.0** - Web framework
- **NumPy 1.26.2** - Mathematical computations
- **Requests 2.31.0** - HTTP client for API calls
- **python-dotenv 1.0** - Environment variable management

### API
- **OpenWeatherMap API** - Weather data provider
  - Current weather endpoint
  - 5-day/3-hour forecast endpoint
  - Air pollution endpoint

## Folder Structure

```
Weather-Prediction-System/
│
├── app.py                      # Flask application entry point
├── requirements.txt            # Python dependencies
├── README.md                   # Project documentation
├── .env.example                # Environment variables template
├── .gitignore                  # Git ignore configuration
│
├── templates/
│   └── index.html              # Main HTML template
│
├── static/
│   ├── css/
│   │   └── style.css           # Complete styling
│   │
│   ├── js/
│   │   ├── app.js               # Main application logic
│   │   └── charts.js            # Chart.js integration
│   │
│   └── icons/
│       └── favicon.svg          # Application favicon
│
└── utils/
    ├── predictor.py             # Weather prediction algorithms
    └── weather_service.py       # OpenWeatherMap API integration
```

## Installation

### Prerequisites
- Python 3.8 or higher
- pip package manager
- OpenWeatherMap API key (free tier available)

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/weather-prediction-system.git
cd weather-prediction-system
```

### Step 2: Create Virtual Environment (Optional but Recommended)

```bash
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure API Key

1. Copy the environment example file:
   ```bash
   cp .env.example .env
   ```

2. Get your free API key from OpenWeatherMap:
   - Visit [OpenWeatherMap](https://openweathermap.org/api)
   - Sign up for a free account
   - Go to API Keys section and copy your key

3. Edit the `.env` file and add your API key:
   ```
   OPENWEATHERMAP_API_KEY=your_actual_api_key_here
   FLASK_SECRET_KEY=your_secret_key_here
   ```

### Step 5: Run the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

## OpenWeatherMap API Configuration

The application uses three OpenWeatherMap endpoints:

### Current Weather
```
GET https://api.openweathermap.org/data/2.5/weather
```
Returns current weather data including temperature, humidity, pressure, wind speed, and more.

### 5-Day Forecast
```
GET https://api.openweathermap.org/data/2.5/forecast
```
Returns 5-day forecast with 3-hour intervals for trend analysis and predictions.

### Air Pollution
```
GET https://api.openweathermap.org/data/2.5/air_pollution
```
Returns current air quality index (AQI) data.

## Prediction Algorithms

### Temperature Prediction

The system uses two algorithms combined for temperature prediction:

#### 1. Weighted Moving Average

```python
def moving_average(values, window=5):
    weights = [0.1, 0.15, 0.2, 0.25, 0.3]
    weighted_sum = sum(v * w for v, w in zip(recent_values, adjusted_weights))
    return weighted_sum
```

Gives more weight to recent values, providing a smoothed average that accounts for recent trends.

#### 2. Linear Regression

```python
def linear_regression(x_values, y_values):
    slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x ** 2)
    intercept = (sum_y - slope * sum_x) / n
    return slope, intercept, predicted_value
```

Fits a line to the temperature data points to project future values.

### Trend Detection

```python
def detect_trend(values):
    recent_avg = average(values[-5:])
    older_avg = average(values[-10:-5])
    if recent_avg - older_avg > threshold:
        return 'Increasing'
    elif recent_avg - older_avg < -threshold:
        return 'Decreasing'
    return 'Stable'
```

Compares recent averages with older values to determine the overall trend direction.

### Confidence Calculation

```python
def calculate_confidence(values, predicted_value):
    std_dev = statistics.stdev(values)
    coefficient_of_variation = (std_dev / mean) * 100
    base_confidence = max(50, 100 - coefficient_of_variation)
    # Adjust based on data length and prediction variance
    return min(99, max(50, adjusted_confidence))
```

Uses statistical measures like standard deviation and coefficient of variation to estimate prediction reliability.

## Chart.js Integration

The application integrates Chart.js for data visualization:

### Chart Types Used
- **Line Charts**: Temperature trends, pressure trends, comparison charts
- **Bar Charts**: Humidity and wind speed visualization

### Key Features
- Smooth animations on data updates
- Theme-aware colors (updates with dark/light mode)
- Responsive canvas sizing
- Custom tooltips with formatted values
- Gradient fills for visual appeal

### Theme Synchronization

Charts automatically update colors based on the selected theme:

```javascript
const observer = new MutationObserver(function(mutations) {
    if (mutation.attributeName === 'data-theme') {
        updateChartColors();
    }
});
```

## LocalStorage Usage

### Theme Preference
```javascript
localStorage.setItem('weather_theme', 'dark');
```

### Favorite Cities
```javascript
const favorites = [
    { city: 'London', country: 'GB', addedAt: '2024-01-01T00:00:00Z' }
];
localStorage.setItem('weather_favorites', JSON.stringify(favorites));
```

### Search History
```javascript
const history = [
    { city: 'Paris', searchedAt: '2024-01-01T12:00:00Z' }
];
localStorage.setItem('weather_history', JSON.stringify(history));
```

### Last Searched City
```javascript
localStorage.setItem('weather_city', 'New York');
```

## Screenshots

### Dashboard - Light Mode
![Dashboard Light](screenshots/dashboard-light.png)

### Dashboard - Dark Mode
![Dashboard Dark](screenshots/dashboard-dark.png)

### 5-Day Forecast
![Forecast](screenshots/forecast.png)

### Prediction Section
![Predictions](screenshots/predictions.png)

### Mobile Responsive View
![Mobile](screenshots/mobile.png)

## Future Enhancements

- [ ] Hourly forecast with 48-hour predictions
- [ ] Weather alerts and notifications
- [ ] Historical weather data comparison
- [ ] Weather maps integration
- [ ] Multiple location comparison
- [ ] Export weather reports (PDF/CSV)
- [ ] Social sharing features
- [ ] PWA support with offline mode
- [ ] Multi-language support
- [ ] Weather-based event suggestions
- [ ] Machine learning model improvements
- [ ] Real-time weather notifications
- [ ] Location-based weather recommendations

## API Rate Limits

OpenWeatherMap Free Tier:
- 60 calls per minute
- 1,000 calls per day

The application caches weather data and manages API calls efficiently to stay within limits.

## Error Handling

The application handles various error scenarios:
- Empty search input
- Invalid city or ZIP code
- API request failures
- Network unavailability
- Invalid API key
- Geolocation permission denied
- API rate limit exceeded

Each error displays a user-friendly message with appropriate context.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Responsive Breakpoints

- Desktop: 1200px+
- Laptop: 1024px - 1199px
- Tablet: 768px - 1023px
- Mobile: 480px - 767px
- Small Mobile: < 480px

## Performance Optimization

- Debounced search input
- Lazy loading of forecast cards
- CSS animations using transform and opacity
- Efficient DOM caching
- Canvas resize optimization
- LocalStorage for data persistence

## License

MIT License

Copyright (c) 2024 Weather Prediction System

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Acknowledgments

- [OpenWeatherMap](https://openweathermap.org/) for providing the weather API
- [Chart.js](https://www.chartjs.org/) for the visualization library
- [Inter Font](https://fonts.google.com/specimen/Inter) for the typography
- Design inspiration from modern SaaS platforms like Linear, Notion, and Vercel

---

Built with care for portfolio demonstration. Feel free to use, modify, and improve!
