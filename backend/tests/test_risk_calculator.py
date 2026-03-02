"""Unit tests for risk score calculation"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from risk_calculator import calculate_risk_score


def test_risk_score_all_normal():
    """Test risk score with all normal telemetry values"""
    telemetry = {
        'engineTemp': 90,
        'oilPressure': 50,
        'brakeWear': 50,
        'batteryHealth': 80
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 0.0


def test_risk_score_high_engine_temp():
    """Test risk score with high engine temperature"""
    telemetry = {
        'engineTemp': 110,  # 10 degrees above threshold
        'oilPressure': 50,
        'brakeWear': 50,
        'batteryHealth': 80
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 20.0  # (110 - 100) * 2


def test_risk_score_low_oil_pressure():
    """Test risk score with low oil pressure"""
    telemetry = {
        'engineTemp': 90,
        'oilPressure': 20,  # 10 PSI below threshold
        'brakeWear': 50,
        'batteryHealth': 80
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 15.0  # (30 - 20) * 1.5


def test_risk_score_high_brake_wear():
    """Test risk score with high brake wear"""
    telemetry = {
        'engineTemp': 90,
        'oilPressure': 50,
        'brakeWear': 80,  # 10% above threshold
        'batteryHealth': 80
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 10.0  # (80 - 70)


def test_risk_score_low_battery_health():
    """Test risk score with low battery health"""
    telemetry = {
        'engineTemp': 90,
        'oilPressure': 50,
        'brakeWear': 50,
        'batteryHealth': 40  # 10% below threshold
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 8.0  # (50 - 40) * 0.8


def test_risk_score_multiple_issues():
    """Test risk score with multiple issues"""
    telemetry = {
        'engineTemp': 105,  # +5 above threshold = 10 points
        'oilPressure': 25,  # -5 below threshold = 7.5 points
        'brakeWear': 75,    # +5 above threshold = 5 points
        'batteryHealth': 45 # -5 below threshold = 4 points
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 26.5


def test_risk_score_bounded_at_100():
    """Test that risk score is capped at 100"""
    telemetry = {
        'engineTemp': 120,  # Maximum
        'oilPressure': 20,  # Minimum
        'brakeWear': 100,   # Maximum
        'batteryHealth': 0  # Minimum
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 100.0


def test_risk_score_bounded_at_0():
    """Test that risk score doesn't go below 0"""
    telemetry = {
        'engineTemp': 60,
        'oilPressure': 80,
        'brakeWear': 0,
        'batteryHealth': 100
    }
    risk = calculate_risk_score(telemetry)
    assert risk == 0.0
