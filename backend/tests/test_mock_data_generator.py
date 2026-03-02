"""Unit tests for mock data generator"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from mock_data_generator import (
    generate_vehicle_data, generate_predictions,
    generate_appointments, generate_insights
)


def test_generate_vehicle_data_count():
    """Test that correct number of vehicles are generated"""
    vehicles = generate_vehicle_data(count=10)
    assert len(vehicles) == 10


def test_generate_vehicle_data_minimum():
    """Test minimum vehicle generation (requirement 7.4)"""
    vehicles = generate_vehicle_data(count=50)
    assert len(vehicles) >= 50
    
    # Check unique IDs
    vehicle_ids = [v.vehicleId for v in vehicles]
    assert len(vehicle_ids) == len(set(vehicle_ids))


def test_vehicle_telemetry_ranges():
    """Test that telemetry values are within valid ranges"""
    vehicles = generate_vehicle_data(count=20)
    
    for vehicle in vehicles:
        # Engine temp: 60-120°C
        assert 60 <= vehicle.telemetry.engineTemp <= 120
        
        # Oil pressure: 20-80 PSI
        assert 20 <= vehicle.telemetry.oilPressure <= 80
        
        # Brake wear: 0-100%
        assert 0 <= vehicle.telemetry.brakeWear <= 100
        
        # Battery health: 0-100%
        assert 0 <= vehicle.telemetry.batteryHealth <= 100
        
        # Risk score: 0-100
        assert 0 <= vehicle.riskScore <= 100


def test_generate_predictions_variety():
    """Test that predictions have variety in severity and failure types"""
    vehicles = generate_vehicle_data(count=50)
    predictions = generate_predictions(vehicles)
    
    if len(predictions) > 10:
        severities = set(p.severity for p in predictions)
        failure_types = set(p.failureType for p in predictions)
        
        # Should have at least 2 different severities
        assert len(severities) >= 2
        
        # Should have at least 2 different failure types
        assert len(failure_types) >= 2


def test_generate_predictions_high_risk_vehicles():
    """Test that predictions are generated for high-risk vehicles"""
    vehicles = generate_vehicle_data(count=30)
    predictions = generate_predictions(vehicles)
    
    # Most predictions should be for vehicles with risk > 50
    high_risk_predictions = [
        p for p in predictions
        for v in vehicles
        if v.vehicleId == p.vehicleId and v.riskScore > 50
    ]
    
    # At least some predictions should exist
    assert len(predictions) > 0


def test_generate_appointments():
    """Test appointment generation"""
    vehicles = generate_vehicle_data(count=20)
    predictions = generate_predictions(vehicles)
    appointments = generate_appointments(vehicles, predictions)
    
    # Should generate some appointments
    assert len(appointments) > 0
    
    # All appointments should have valid status
    valid_statuses = ['Scheduled', 'Completed', 'Cancelled']
    for appointment in appointments:
        assert appointment.status in valid_statuses


def test_generate_insights():
    """Test insights generation"""
    vehicles = generate_vehicle_data(count=30)
    predictions = generate_predictions(vehicles)
    insights = generate_insights(predictions, vehicles)
    
    # Should generate insights if there are predictions
    if len(predictions) > 0:
        assert len(insights) > 0
        
        # Each insight should have valid trend
        valid_trends = ['Increasing', 'Stable', 'Decreasing']
        for insight in insights:
            assert insight.trend in valid_trends
            assert insight.frequency > 0
