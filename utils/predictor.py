"""
Weather Prediction Module

This module provides weather prediction capabilities using:
- Moving Average Algorithm
- Linear Regression
- Trend Detection
- Confidence Calculation
"""

import numpy as np
from typing import List, Dict, Tuple, Optional
from datetime import datetime, timedelta
import statistics


class WeatherPredictor:
    """Handles weather prediction using various algorithms."""

    def __init__(self, historical_data: Optional[List[Dict]] = None):
        """Initialize the predictor with optional historical data."""
        self.historical_data = historical_data or []
        self.weights = [0.1, 0.15, 0.2, 0.25, 0.3]

    def set_historical_data(self, data: List[Dict]):
        """Set historical weather data for predictions."""
        self.historical_data = data

    def moving_average(self, values: List[float], window: int = 5) -> float:
        """
        Calculate weighted moving average for prediction.

        Args:
            values: List of historical values
            window: Number of periods to consider

        Returns:
            Predicted value based on weighted moving average
        """
        if not values or len(values) < 2:
            return values[0] if values else 0

        recent_values = values[-window:] if len(values) >= window else values

        if len(recent_values) < len(self.weights):
            adjusted_weights = self.weights[:len(recent_values)]
            adjusted_weights = [w / sum(adjusted_weights) for w in adjusted_weights]
        else:
            adjusted_weights = self.weights[-len(recent_values):]
            adjusted_weights = [w / sum(adjusted_weights) for w in adjusted_weights]

        weighted_sum = sum(v * w for v, w in zip(recent_values, adjusted_weights))
        return round(weighted_sum, 2)

    def linear_regression(self, x_values: List[int], y_values: List[float]) -> Tuple[float, float, float]:
        """
        Perform linear regression for prediction.

        Args:
            x_values: Time indices
            y_values: Corresponding values

        Returns:
            Tuple of (slope, intercept, predicted_next_value)
        """
        if len(x_values) < 2 or len(y_values) < 2:
            return 0, y_values[0] if y_values else 0, y_values[0] if y_values else 0

        x = np.array(x_values)
        y = np.array(y_values)

        n = len(x)
        sum_x = np.sum(x)
        sum_y = np.sum(y)
        sum_xy = np.sum(x * y)
        sum_x2 = np.sum(x ** 2)

        slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x ** 2) if (n * sum_x2 - sum_x ** 2) != 0 else 0
        intercept = (sum_y - slope * sum_x) / n

        next_x = x_values[-1] + 1
        predicted = slope * next_x + intercept

        return round(slope, 4), round(intercept, 2), round(predicted, 2)

    def detect_trend(self, values: List[float]) -> str:
        """
        Detect the trend direction from historical values.

        Args:
            values: List of historical values

        Returns:
            Trend description: 'Increasing', 'Decreasing', or 'Stable'
        """
        if len(values) < 2:
            return 'Stable'

        recent = values[-5:] if len(values) >= 5 else values
        older = values[-10:-5] if len(values) >= 10 else values[:-len(recent) // 2] if len(values) > len(recent) else []

        if not older:
            avg_recent = statistics.mean(recent)
            avg_older = statistics.mean(values[:len(recent)])
        else:
            avg_recent = statistics.mean(recent)
            avg_older = statistics.mean(older)

        diff = avg_recent - avg_older
        threshold = 0.5

        if diff > threshold:
            return 'Increasing'
        elif diff < -threshold:
            return 'Decreasing'
        else:
            return 'Stable'

    def calculate_confidence(self, values: List[float], predicted_value: float) -> float:
        """
        Calculate prediction confidence based on data variance.

        Args:
            values: Historical values
            predicted_value: The predicted value

        Returns:
            Confidence percentage (0-100)
        """
        if len(values) < 2:
            return 50.0

        mean_val = statistics.mean(values)
        std_dev = statistics.stdev(values) if len(values) > 1 else 0

        if std_dev == 0:
            return 95.0

        coefficient_of_variation = (std_dev / abs(mean_val)) * 100 if mean_val != 0 else 0

        base_confidence = max(50, 100 - coefficient_of_variation)

        if len(values) >= 10:
            base_confidence += 10
        elif len(values) >= 5:
            base_confidence += 5

        prediction_deviation = abs(predicted_value - values[-1]) / abs(values[-1]) if values[-1] != 0 else 0
        if prediction_deviation > 0.2:
            base_confidence -= 10
        elif prediction_deviation > 0.1:
            base_confidence -= 5

        return round(min(99, max(50, base_confidence)), 1)

    def predict_temperature(self, temperatures: List[float]) -> Dict:
        """
        Predict future temperature using multiple methods.

        Args:
            temperatures: List of historical temperatures

        Returns:
            Dictionary with prediction results
        """
        if not temperatures:
            return {
                'current': 0,
                'predicted': 0,
                'trend': 'Stable',
                'confidence': 50,
                'methods': {}
            }

        current_temp = temperatures[-1]

        ma_prediction = self.moving_average(temperatures)

        x_values = list(range(len(temperatures)))
        slope, intercept, lr_prediction = self.linear_regression(x_values, temperatures)

        combined_prediction = (ma_prediction + lr_prediction) / 2

        trend = self.detect_trend(temperatures)

        confidence = self.calculate_confidence(temperatures, combined_prediction)

        return {
            'current': round(current_temp, 2),
            'predicted': round(combined_prediction, 2),
            'trend': trend,
            'confidence': confidence,
            'methods': {
                'moving_average': ma_prediction,
                'linear_regression': lr_prediction,
                'slope': slope,
                'intercept': intercept
            }
        }

    def predict_humidity(self, humidity_values: List[float]) -> Dict:
        """
        Predict future humidity.

        Args:
            humidity_values: List of historical humidity values

        Returns:
            Dictionary with prediction results
        """
        if not humidity_values:
            return {
                'current': 0,
                'predicted': 0,
                'trend': 'Stable',
                'confidence': 50
            }

        current_humidity = humidity_values[-1]

        ma_prediction = self.moving_average(humidity_values)

        trend = self.detect_trend(humidity_values)

        confidence = self.calculate_confidence(humidity_values, ma_prediction)

        return {
            'current': round(current_humidity, 2),
            'predicted': round(ma_prediction, 2),
            'trend': trend,
            'confidence': confidence
        }

    def predict_pressure(self, pressure_values: List[float]) -> Dict:
        """
        Predict future atmospheric pressure.

        Args:
            pressure_values: List of historical pressure values

        Returns:
            Dictionary with prediction results
        """
        if not pressure_values:
            return {
                'current': 0,
                'predicted': 0,
                'trend': 'Stable',
                'confidence': 50
            }

        current_pressure = pressure_values[-1]
        ma_prediction = self.moving_average(pressure_values)
        trend = self.detect_trend(pressure_values)
        confidence = self.calculate_confidence(pressure_values, ma_prediction)

        return {
            'current': round(current_pressure, 2),
            'predicted': round(ma_prediction, 2),
            'trend': trend,
            'confidence': confidence
        }

    def predict_wind_speed(self, wind_values: List[float]) -> Dict:
        """
        Predict future wind speed.

        Args:
            wind_values: List of historical wind speed values

        Returns:
            Dictionary with prediction results
        """
        if not wind_values:
            return {
                'current': 0,
                'predicted': 0,
                'trend': 'Stable',
                'confidence': 50
            }

        current_wind = wind_values[-1]
        ma_prediction = self.moving_average(wind_values)
        trend = self.detect_trend(wind_values)
        confidence = self.calculate_confidence(wind_values, ma_prediction)

        return {
            'current': round(current_wind, 2),
            'predicted': round(ma_prediction, 2),
            'trend': trend,
            'confidence': confidence
        }

    def generate_weather_insights(self, current_data: Dict, predictions: Dict) -> List[str]:
        """
        Generate weather insights based on current data and predictions.

        Args:
            current_data: Current weather data
            predictions: Prediction results

        Returns:
            List of insight strings
        """
        insights = []

        temp_prediction = predictions.get('temperature', {})
        humidity_prediction = predictions.get('humidity', {})

        current_temp = current_data.get('temperature', 0)
        predicted_temp = temp_prediction.get('predicted', current_temp)
        temp_trend = temp_prediction.get('trend', 'Stable')

        if temp_trend == 'Increasing':
            diff = predicted_temp - current_temp
            if diff > 3:
                insights.append('Temperature likely to rise significantly tomorrow.')
            else:
                insights.append('Temperature likely to increase tomorrow.')
        elif temp_trend == 'Decreasing':
            diff = current_temp - predicted_temp
            if diff > 3:
                insights.append('Temperature expected to drop significantly.')
            else:
                insights.append('Temperature likely to decrease tomorrow.')
        else:
            insights.append('Temperature expected to remain stable.')

        current_humidity = current_data.get('humidity', 0)
        if current_humidity > 80:
            insights.append('High humidity levels detected.')
        elif current_humidity < 30:
            insights.append('Low humidity levels - stay hydrated.')

        wind_speed = current_data.get('wind_speed', 0)
        if wind_speed > 50:
            insights.append('Strong winds expected - exercise caution.')
        elif wind_speed > 30:
            insights.append('Moderate to strong winds expected.')

        weather_condition = current_data.get('weather_main', '').lower()
        if 'rain' in weather_condition or 'drizzle' in weather_condition:
            insights.append('Rainfall expected - carry an umbrella.')
        elif 'clear' in weather_condition:
            if current_temp > 30:
                insights.append('Hot and clear weather - use sun protection.')
            else:
                insights.append('Pleasant clear weather for outdoor activities.')
        elif 'cloud' in weather_condition:
            insights.append('Partly cloudy conditions expected.')

        if current_temp >= 20 and current_temp <= 28 and current_humidity >= 40 and current_humidity <= 60:
            insights.append('Pleasant weather for outdoor activities.')
        elif current_temp < 10:
            insights.append('Cold weather - dress warmly.')

        visibility = current_data.get('visibility', 10000)
        if visibility < 1000:
            insights.append('Low visibility - be cautious while driving.')

        return insights[:5] if insights else ['Weather patterns are normal.']


# Standalone functions for direct use
def predict_temperature(temperatures: List[float]) -> Dict:
    """Standalone function to predict temperature."""
    predictor = WeatherPredictor()
    return predictor.predict_temperature(temperatures)


def predict_humidity(humidity_values: List[float]) -> Dict:
    """Standalone function to predict humidity."""
    predictor = WeatherPredictor()
    return predictor.predict_humidity(humidity_values)


def generate_insights(current_data: Dict, predictions: Dict) -> List[str]:
    """Standalone function to generate weather insights."""
    predictor = WeatherPredictor()
    return predictor.generate_weather_insights(current_data, predictions)
