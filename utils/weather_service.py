"""
Weather Service Module

Handles all interactions with the OpenWeatherMap API
and provides weather data to the application.
"""

import os
import requests
from typing import Dict, Optional, List
from datetime import datetime
from dotenv import load_dotenv
from urllib.parse import quote

load_dotenv()


class WeatherService:
    """Service for fetching weather data from OpenWeatherMap API."""

    BASE_URL = "https://api.openweathermap.org/data/2.5"
    GEO_URL = "https://api.openweathermap.org/geo/1.0"

    def __init__(self, api_key: Optional[str] = None):
        """
        Initialize the weather service.

        Args:
            api_key: OpenWeatherMap API key (uses environment variable if not provided)
        """
        self.api_key = api_key or os.getenv('OPENWEATHERMAP_API_KEY')
        if not self.api_key or self.api_key == 'your_api_key_here':
            self.api_key = None

    def _make_request(self, url: str, params: Dict) -> Dict:
        """
        Make an HTTP request to the API.

        Args:
            url: The endpoint URL
            params: Query parameters

        Returns:
            JSON response as dictionary

        Raises:
            Exception: If request fails
        """
        if not self.api_key:
            return {
                'error': True,
                'message': 'API key not configured. Please set OPENWEATHERMAP_API_KEY in your .env file.'
            }

        params['appid'] = self.api_key
        params['units'] = 'metric'

        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.Timeout:
            return {'error': True, 'message': 'Request timed out. Please try again.'}
        except requests.exceptions.ConnectionError:
            return {'error': True, 'message': 'Unable to connect to weather service. Check your internet connection.'}
        except requests.exceptions.HTTPError as e:
            if response.status_code == 401:
                return {'error': True, 'message': 'Invalid API key. Please check your OpenWeatherMap API key.'}
            elif response.status_code == 404:
                return {'error': True, 'message': 'Location not found. Please check the city name or ZIP code.'}
            elif response.status_code == 429:
                return {'error': True, 'message': 'API rate limit exceeded. Please try again later.'}
            return {'error': True, 'message': f'HTTP Error: {str(e)}'}
        except requests.exceptions.RequestException as e:
            return {'error': True, 'message': f'Request failed: {str(e)}'}
        except ValueError as e:
            return {'error': True, 'message': 'Invalid response from weather service.'}

    def get_current_weather(self, city: Optional[str] = None, lat: Optional[float] = None,
                           lon: Optional[float] = None, zip_code: Optional[str] = None) -> Dict:
        """
        Get current weather data.

        Args:
            city: City name
            lat: Latitude coordinate
            lon: Longitude coordinate
            zip_code: ZIP/postal code with country code (e.g., "94040,us")

        Returns:
            Weather data dictionary
        """
        url = f"{self.BASE_URL}/weather"
        params = {}

        if lat is not None and lon is not None:
            params['lat'] = lat
            params['lon'] = lon
        elif zip_code:
            if ',' not in zip_code:
                zip_code = f"{zip_code},us"
            params['zip'] = zip_code
        elif city:
            params['q'] = city
        else:
            return {'error': True, 'message': 'Please provide a city name, coordinates, or ZIP code.'}

        return self._make_request(url, params)

    def get_forecast(self, city: Optional[str] = None, lat: Optional[float] = None,
                    lon: Optional[float] = None, zip_code: Optional[str] = None) -> Dict:
        """
        Get 5-day weather forecast.

        Args:
            city: City name
            lat: Latitude coordinate
            lon: Longitude coordinate
            zip_code: ZIP/postal code

        Returns:
            Forecast data dictionary
        """
        url = f"{self.BASE_URL}/forecast"
        params = {}

        if lat is not None and lon is not None:
            params['lat'] = lat
            params['lon'] = lon
        elif zip_code:
            if ',' not in zip_code:
                zip_code = f"{zip_code},us"
            params['zip'] = zip_code
        elif city:
            params['q'] = city
        else:
            return {'error': True, 'message': 'Please provide a city name, coordinates, or ZIP code.'}

        return self._make_request(url, params)

    def get_coordinates(self, city: str) -> Optional[tuple]:
        """
        Get coordinates (lat, lon) for a city name.

        Args:
            city: City name

        Returns:
            Tuple of (lat, lon) or None if not found
        """
        if not self.api_key:
            return None

        url = f"{self.GEO_URL}/direct"
        params = {'q': city, 'limit': 1, 'appid': self.api_key}

        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            if data:
                return (data[0]['lat'], data[0]['lon'])
            return None
        except Exception:
            return None

    def get_air_quality(self, lat: float, lon: float) -> Dict:
        """
        Get air quality index for coordinates.

        Args:
            lat: Latitude
            lon: Longitude

        Returns:
            Air quality data
        """
        url = f"{self.BASE_URL}/air_pollution"
        params = {'lat': lat, 'lon': lon}

        if not self.api_key:
            return {'error': True, 'message': 'API key not configured.'}

        try:
            response = requests.get(url, params={**params, 'appid': self.api_key}, timeout=10)
            response.raise_for_status()
            data = response.json()

            if data.get('list') and len(data['list']) > 0:
                aqi = data['list'][0].get('main', {}).get('aqi', 0)
                components = data['list'][0].get('components', {})
                return {
                    'aqi': aqi,
                    'components': components,
                    'level': self._get_aqi_level(aqi)
                }
            return {'aqi': 0, 'level': 'Unknown', 'components': {}}
        except Exception:
            return {'aqi': 0, 'level': 'Unknown', 'components': {}}

    def _get_aqi_level(self, aqi: int) -> str:
        """Convert AQI number to level description."""
        levels = {
            1: 'Good',
            2: 'Fair',
            3: 'Moderate',
            4: 'Poor',
            5: 'Very Poor'
        }
        return levels.get(aqi, 'Unknown')

    def format_weather_data(self, raw_data: Dict) -> Dict:
        """
        Format raw weather API response into a clean structure.

        Args:
            raw_data: Raw API response

        Returns:
            Formatted weather data dictionary
        """
        if raw_data.get('error'):
            return raw_data

        if raw_data.get('cod') and raw_data.get('cod') != 200:
            message = raw_data.get('message', 'Unknown error occurred')
            return {'error': True, 'message': message.capitalize()}

        try:
            sys_data = raw_data.get('sys', {})
            main_data = raw_data.get('main', {})
            weather_data = raw_data.get('weather', [{}])[0]
            wind_data = raw_data.get('wind', {})
            clouds_data = raw_data.get('clouds', {})
            coord = raw_data.get('coord', {})

            weather = {
                'city': raw_data.get('name', 'Unknown'),
                'country': sys_data.get('country', ''),
                'latitude': coord.get('lat', 0),
                'longitude': coord.get('lon', 0),
                'temperature': round(main_data.get('temp', 0), 1),
                'feels_like': round(main_data.get('feels_like', 0), 1),
                'temp_min': round(main_data.get('temp_min', 0), 1),
                'temp_max': round(main_data.get('temp_max', 0), 1),
                'humidity': main_data.get('humidity', 0),
                'pressure': main_data.get('pressure', 0),
                'sea_level': main_data.get('sea_level', main_data.get('pressure', 0)),
                'ground_level': main_data.get('grnd_level', main_data.get('pressure', 0)),
                'weather_main': weather_data.get('main', 'Unknown'),
                'weather_description': weather_data.get('description', '').title(),
                'weather_icon': weather_data.get('icon', ''),
                'wind_speed': round(wind_data.get('speed', 0), 1),
                'wind_direction': wind_data.get('deg', 0),
                'wind_gust': wind_data.get('gust', 0),
                'cloud_percentage': clouds_data.get('all', 0),
                'visibility': raw_data.get('visibility', 10000),
                'sunrise': datetime.fromtimestamp(sys_data.get('sunrise', 0)).strftime('%H:%M:%S'),
                'sunset': datetime.fromtimestamp(sys_data.get('sunset', 0)).strftime('%H:%M:%S'),
                'date': datetime.now().strftime('%A, %B %d, %Y'),
                'time': datetime.now().strftime('%H:%M:%S'),
                'dt': raw_data.get('dt', int(datetime.now().timestamp()))
            }

            return {'success': True, 'data': weather}
        except Exception as e:
            return {'error': True, 'message': f'Failed to process weather data: {str(e)}'}

    def format_forecast_data(self, raw_data: Dict) -> Dict:
        """
        Format raw forecast API response and extract daily forecasts.

        Args:
            raw_data: Raw API response

        Returns:
            Formatted forecast data dictionary
        """
        if raw_data.get('error'):
            return raw_data

        if raw_data.get('cod') and raw_data.get('cod') != '200':
            message = raw_data.get('message', 'Unknown error occurred')
            return {'error': True, 'message': message.capitalize() if isinstance(message, str) else 'Unknown error'}

        try:
            city_data = raw_data.get('city', {})
            forecast_list = raw_data.get('list', [])

            daily_forecasts = {}
            for item in forecast_list:
                dt_txt = item.get('dt_txt', '')
                if dt_txt:
                    date_str = dt_txt.split(' ')[0]
                    if date_str not in daily_forecasts:
                        daily_forecasts[date_str] = {
                            'temps': [],
                            'humidity': [],
                            'wind_speed': [],
                            'weather': [],
                            'icons': []
                        }

                    main = item.get('main', {})
                    wind = item.get('wind', {})
                    weather = item.get('weather', [{}])[0]

                    daily_forecasts[date_str]['temps'].append(main.get('temp', 0))
                    daily_forecasts[date_str]['humidity'].append(main.get('humidity', 0))
                    daily_forecasts[date_str]['wind_speed'].append(round(wind.get('speed', 0), 1))
                    daily_forecasts[date_str]['weather'].append(weather.get('description', '').title())
                    daily_forecasts[date_str]['icons'].append(weather.get('icon', ''))

            formatted_days = []
            for i, (date, data) in enumerate(daily_forecasts.items()):
                if i >= 5:
                    break

                date_obj = datetime.strptime(date, '%Y-%m-%d')
                formatted_days.append({
                    'date': date_obj.strftime('%A, %b %d'),
                    'date_short': date_obj.strftime('%b %d'),
                    'day': date_obj.strftime('%A'),
                    'temp_max': round(max(data['temps']), 1) if data['temps'] else 0,
                    'temp_min': round(min(data['temps']), 1) if data['temps'] else 0,
                    'humidity': round(sum(data['humidity']) / len(data['humidity'])) if data['humidity'] else 0,
                    'wind_speed': round(sum(data['wind_speed']) / len(data['wind_speed']), 1) if data['wind_speed'] else 0,
                    'weather_description': max(set(data['weather']), key=data['weather'].count) if data['weather'] else 'Unknown',
                    'weather_icon': max(set(data['icons']), key=data['icons'].count) if data['icons'] else ''
                })

            return {
                'success': True,
                'city': city_data.get('name', 'Unknown'),
                'country': city_data.get('country', ''),
                'forecasts': formatted_days
            }
        except Exception as e:
            return {'error': True, 'message': f'Failed to process forecast data: {str(e)}'}


# Standalone functions
def get_weather(city: str = None, lat: float = None, lon: float = None, zip_code: str = None) -> Dict:
    """Get formatted weather data."""
    service = WeatherService()
    raw = service.get_current_weather(city=city, lat=lat, lon=lon, zip_code=zip_code)
    return service.format_weather_data(raw)


def get_forecast_data(city: str = None, lat: float = None, lon: float = None, zip_code: str = None) -> Dict:
    """Get formatted forecast data."""
    service = WeatherService()
    raw = service.get_forecast(city=city, lat=lat, lon=lon, zip_code=zip_code)
    return service.format_forecast_data(raw)


def get_air_quality_data(lat: float, lon: float) -> Dict:
    """Get air quality data."""
    service = WeatherService()
    return service.get_air_quality(lat, lon)
