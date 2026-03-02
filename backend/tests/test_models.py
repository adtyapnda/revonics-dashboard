"""Unit tests for data models"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from models import Vehicle, Telemetry, Prediction, Appointment, InsightData


def test_vehicle_serialization():
    """Test Vehicle to_dict and from_dict"""
    telemetry = Telemetry(
        engineTemp=95.5,
        oilPressure=45.0,
        brakeWear=30.0,
        batteryHealth=85.0
    )
    
    vehicle = Vehicle(
        vehicleId='VEH-TEST123',
        model='Tesla Model 3',
        year=2023,
        telemetry=telemetry,
        riskScore=15.5,
        lastUpdated='2026-03-01T00:00:00Z'
    )
    
    # Test to_dict
    vehicle_dict = vehicle.to_dict()
    assert vehicle_dict['vehicleId'] == 'VEH-TEST123'
    assert vehicle_dict['model'] == 'Tesla Model 3'
    assert vehicle_dict['telemetry']['engineTemp'] == 95.5
    
    # Test from_dict
    vehicle_restored = Vehicle.from_dict(vehicle_dict)
    assert vehicle_restored.vehicleId == vehicle.vehicleId
    assert vehicle_restored.telemetry.engineTemp == telemetry.engineTemp


def test_vehicle_dynamodb_conversion():
    """Test Vehicle DynamoDB serialization"""
    telemetry = Telemetry(
        engineTemp=100.0,
        oilPressure=50.0,
        brakeWear=60.0,
        batteryHealth=70.0
    )
    
    vehicle = Vehicle(
        vehicleId='VEH-DDB123',
        model='Ford F-150',
        year=2024,
        telemetry=telemetry,
        riskScore=25.0,
        lastUpdated='2026-03-01T00:00:00Z'
    )
    
    # Test to_dynamodb
    ddb_item = vehicle.to_dynamodb()
    assert ddb_item['vehicleId'] == 'VEH-DDB123'
    assert ddb_item['engineTemp'] == 100.0
    assert 'telemetry' not in ddb_item  # Should be flattened
    
    # Test from_dynamodb
    vehicle_restored = Vehicle.from_dynamodb(ddb_item)
    assert vehicle_restored.vehicleId == vehicle.vehicleId
    assert vehicle_restored.telemetry.engineTemp == 100.0


def test_prediction_serialization():
    """Test Prediction serialization"""
    prediction = Prediction(
        predictionId='PRED-TEST123',
        vehicleId='VEH-TEST123',
        failureType='Engine Overheating',
        severity='Critical',
        predictedDate='2026-03-15T00:00:00Z',
        confidence=85.5,
        estimatedDaysUntilFailure=14,
        createdAt='2026-03-01T00:00:00Z'
    )
    
    pred_dict = prediction.to_dict()
    assert pred_dict['severity'] == 'Critical'
    assert pred_dict['estimatedDaysUntilFailure'] == 14
    
    pred_restored = Prediction.from_dict(pred_dict)
    assert pred_restored.predictionId == prediction.predictionId


def test_appointment_serialization():
    """Test Appointment serialization"""
    appointment = Appointment(
        appointmentId='APT-TEST123',
        vehicleId='VEH-TEST123',
        serviceType='Brake Service',
        scheduledDate='2026-03-10T10:00:00Z',
        status='Scheduled',
        notes='Regular maintenance',
        createdAt='2026-03-01T00:00:00Z',
        updatedAt='2026-03-01T00:00:00Z'
    )
    
    apt_dict = appointment.to_dict()
    assert apt_dict['status'] == 'Scheduled'
    assert apt_dict['notes'] == 'Regular maintenance'
    
    apt_restored = Appointment.from_dict(apt_dict)
    assert apt_restored.appointmentId == appointment.appointmentId


def test_insight_serialization():
    """Test InsightData serialization"""
    insight = InsightData(
        failureType='Brake Failure',
        frequency=15,
        affectedModels=['Tesla Model 3', 'Ford F-150'],
        trend='Increasing',
        trendPercentage=12.5,
        lastCalculated='2026-03-01T00:00:00Z'
    )
    
    insight_dict = insight.to_dict()
    assert insight_dict['frequency'] == 15
    assert len(insight_dict['affectedModels']) == 2
    
    insight_restored = InsightData.from_dict(insight_dict)
    assert insight_restored.failureType == insight.failureType
