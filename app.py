"""
Weather Prediction System - Flask Application (CLEAN VERSION)
NO LOGIN / NO SUPABASE / DEPLOYMENT SAFE
"""

import os
from datetime import datetime
from flask import Flask, render_template, jsonify, request

from utils.weather_service import WeatherService
from utils.predictor import WeatherPredictor, generate_insights

app = Flask(__name__)

# Secret key (optional for sessions later if needed)
app.secret_key = os.getenv('FLASK_SECRET_KEY', 'weather_prediction_system_secret_key_2024')

# Services
weather_service = WeatherService()
predictor = WeatherPredictor()


# =========================
# HOME ROUTE
# =========================
@app.route('/')
def index():
    """Render main dashboard"""
    return render_template('index.html')


# =========================
# CURRENT WEATHER API
# =========================
@app.route('/weather')
def get_weather():
    city = request.args.get('city', '').strip()
    lat = request.args.get('lat', type=float)
    lon = request.args.get('lon', type=float)
    zip_code = request.args.get('zip', '').strip()

    if not city and lat is None and lon is None and not zip_code:
        return jsonify({
            'success': False,
            'error': 'Please provide city, coordinates, or ZIP code'
        }), 400

    if city:
        raw_data = weather_service.get_current_weather(city=city)
    elif lat is not None and lon is not None:
        raw_data = weather_service.get_current_weather(lat=lat, lon=lon)
    else:
        raw_data = weather_service.get_current_weather(zip_code=zip_code)

    result = weather_service.format_weather_data(raw_data)

    if result.get('error'):
        return jsonify({'success': False, 'error': result['message']}), 400

    weather_data = result.get('data', {})

    # AQI
    if weather_data.get('latitude') and weather_data.get('longitude'):
        aqi = weather_service.get_air_quality(
            weather_data['latitude'],
            weather_data['longitude']
        )
        weather_data['aqi'] = aqi.get('aqi', 0)
        weather_data['aqi_level'] = aqi.get('level', 'Unknown')

    return jsonify({
        'success': True,
        'data': weather_data
    })


# =========================
# FORECAST API
# =========================
@app.route('/forecast')
def get_forecast():
    city = request.args.get('city', '').strip()
    lat = request.args.get('lat', type=float)
    lon = request.args.get('lon', type=float)
    zip_code = request.args.get('zip', '').strip()

    if not city and lat is None and lon is None and not zip_code:
        return jsonify({
            'success': False,
            'error': 'Missing input parameters'
        }), 400

    if city:
        raw_data = weather_service.get_forecast(city=city)
    elif lat is not None and lon is not None:
        raw_data = weather_service.get_forecast(lat=lat, lon=lon)
    else:
        raw_data = weather_service.get_forecast(zip_code=zip_code)

    result = weather_service.format_forecast_data(raw_data)

    if result.get('error'):
        return jsonify({'success': False, 'error': result['message']}), 400

    return jsonify({
        'success': True,
        'city': result.get('city'),
        'country': result.get('country'),
        'forecasts': result.get('forecasts', [])
    })


# =========================
# PREDICTION API
# =========================
@app.route('/predict')
def get_predictions():
    city = request.args.get('city', '').strip()
    lat = request.args.get('lat', type=float)
    lon = request.args.get('lon', type=float)

    if not city and lat is None and lon is None:
        return jsonify({
            'success': False,
            'error': 'City or coordinates required'
        }), 400

    if city:
        forecast_data = weather_service.get_forecast(city=city)
    else:
        forecast_data = weather_service.get_forecast(lat=lat, lon=lon)

    if forecast_data.get('error') or forecast_data.get('cod') != '200':
        return jsonify({
            'success': False,
            'error': forecast_data.get('message', 'Failed to fetch forecast')
        }), 400

    try:
        forecast_list = forecast_data.get('list', [])

        temperatures = [i['main']['temp'] for i in forecast_list]
        humidity = [i['main']['humidity'] for i in forecast_list]
        pressure = [i['main']['pressure'] for i in forecast_list]
        wind = [i['wind']['speed'] for i in forecast_list]

        predictions = {
            'temperature': predictor.predict_temperature(temperatures),
            'humidity': predictor.predict_humidity(humidity),
            'pressure': predictor.predict_pressure(pressure),
            'wind': predictor.predict_wind_speed(wind)
        }

        current_data = {
            'temperature': temperatures[0] if temperatures else 0,
            'humidity': humidity[0] if humidity else 0,
            'wind_speed': wind[0] if wind else 0,
            'weather_main': forecast_list[0]['weather'][0]['main'] if forecast_list else ''
        }

        insights = generate_insights(current_data, predictions)

        return jsonify({
            'success': True,
            'predictions': predictions,
            'insights': insights,
            'trend_data': {
                'temperatures': temperatures[:24],
                'humidity': humidity[:24],
                'pressure': pressure[:24],
                'wind': wind[:24]
            }
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# =========================
# FAVORITES (NO DB - FRONTEND ONLY)
# =========================
@app.route('/favorites', methods=['GET', 'POST', 'DELETE'])
def favorites():
    return jsonify({
        'success': True,
        'message': 'Favorites handled in frontend (localStorage)'
    })


# =========================
# HISTORY (NO DB - FRONTEND ONLY)
# =========================
@app.route('/history', methods=['GET', 'POST', 'DELETE'])
def history():
    return jsonify({
        'success': True,
        'message': 'History handled in frontend (localStorage)'
    })


# =========================
# ERROR HANDLERS
# =========================
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Route not found'
    }), 404


@app.errorhandler(500)
def server_error(error):
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


# =========================
# CONTEXT
# =========================
@app.context_processor
def inject_data():
    return {
        'current_year': datetime.now().year,
        'current_date': datetime.now().strftime('%A, %B %d, %Y')
    }


# =========================
# RUN APP
# =========================
if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)