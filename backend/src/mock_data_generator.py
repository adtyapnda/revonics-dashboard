"""Mock data generator for ReVonics Dashboard"""
import random
import uuid
from decimal import Decimal
from datetime import datetime, timedelta
from typing import List, Dict
from models import Vehicle, Prediction, Appointment, InsightData, Telemetry
from risk_calculator import calculate_risk_score


# Vehicle models for simulation
VEHICLE_MODELS = [
    'Amazon Voyager', 'Amazon Titan', 'Amazon Zenith',
    'Amazon Cascade', 'Amazon Horizon', 'Amazon Velocity',
    'Amazon Nexus', 'Amazon Phantom', 'Amazon Solstice',
    'Amazon Meridian', 'Amazon Eclipse', 'Amazon Vanguard'
]

# Failure types for predictions
FAILURE_TYPES = [
    'Engine Overheating', 'Brake Failure', 'Battery Degradation',
    'Oil Pressure Drop', 'Transmission Issue', 'Suspension Wear',
    'Electrical System Fault', 'Cooling System Failure'
]

# Service types for appointments
SERVICE_TYPES = [
    'Preventive Maintenance', 'Brake Service', 'Battery Replacement',
    'Oil Change', 'Transmission Service', 'Electrical Repair',
    'Cooling System Service', 'Suspension Repair'
]


def generate_vehicle_data(count: int = 50) -> List[Vehicle]:
    """
    Generate mock vehicle data with realistic telemetry values.
    
    Args:
        count: Number of vehicles to generate (default 50)
        
    Returns:
        List of Vehicle objects with unique IDs
    """
    vehicles = []
    
    for i in range(count):
        # Generate telemetry with realistic ranges
        telemetry = Telemetry(
            engineTemp=Decimal(str(round(random.uniform(60, 120), 1))),
            oilPressure=Decimal(str(round(random.uniform(20, 80), 1))),
            brakeWear=Decimal(str(round(random.uniform(0, 100), 1))),
            batteryHealth=Decimal(str(round(random.uniform(0, 100), 1)))
        )
        
        # Calculate risk score based on telemetry
        risk_score = calculate_risk_score(telemetry.to_dict())
        
        vehicle = Vehicle(
            vehicleId=f"VEH-{str(uuid.uuid4())[:8].upper()}",
            model=random.choice(VEHICLE_MODELS),
            year=random.randint(2018, 2024),
            telemetry=telemetry,
            riskScore=risk_score,
            lastUpdated=datetime.utcnow().isoformat() + 'Z'
        )
        vehicles.append(vehicle)
    
    return vehicles


def generate_predictions(vehicles: List[Vehicle]) -> List[Prediction]:
    """
    Generate predictions for vehicles with risk scores > 50.
    
    Args:
        vehicles: List of Vehicle objects
        
    Returns:
        List of Prediction objects with varied severity levels
    """
    predictions = []
    
    for vehicle in vehicles:
        # Only generate predictions for vehicles with risk > 50
        if vehicle.riskScore > 50:
            # Determine severity based on risk score
            if vehicle.riskScore >= 80:
                severity = 'Critical'
                days_until_failure = random.randint(1, 7)
            elif vehicle.riskScore >= 65:
                severity = 'High'
                days_until_failure = random.randint(7, 21)
            else:
                severity = 'Medium'
                days_until_failure = random.randint(21, 60)
            
            # Select failure type based on telemetry
            if vehicle.telemetry.engineTemp > 100:
                failure_type = 'Engine Overheating'
            elif vehicle.telemetry.oilPressure < 30:
                failure_type = 'Oil Pressure Drop'
            elif vehicle.telemetry.brakeWear > 70:
                failure_type = 'Brake Failure'
            elif vehicle.telemetry.batteryHealth < 50:
                failure_type = 'Battery Degradation'
            else:
                failure_type = random.choice(FAILURE_TYPES)
            
            predicted_date = datetime.utcnow() + timedelta(days=days_until_failure)
            
            prediction = Prediction(
                predictionId=f"PRED-{str(uuid.uuid4())[:8].upper()}",
                vehicleId=vehicle.vehicleId,
                failureType=failure_type,
                severity=severity,
                predictedDate=predicted_date.isoformat() + 'Z',
                confidence=Decimal(str(round(random.uniform(70, 95), 1))),
                estimatedDaysUntilFailure=days_until_failure,
                createdAt=datetime.utcnow().isoformat() + 'Z'
            )
            predictions.append(prediction)
    
    # Add some low severity predictions for variety
    low_risk_vehicles = [v for v in vehicles if v.riskScore <= 50]
    for vehicle in random.sample(low_risk_vehicles, min(5, len(low_risk_vehicles))):
        prediction = Prediction(
            predictionId=f"PRED-{str(uuid.uuid4())[:8].upper()}",
            vehicleId=vehicle.vehicleId,
            failureType=random.choice(FAILURE_TYPES),
            severity='Low',
            predictedDate=(datetime.utcnow() + timedelta(days=random.randint(60, 180))).isoformat() + 'Z',
            confidence=Decimal(str(round(random.uniform(60, 75), 1))),
            estimatedDaysUntilFailure=random.randint(60, 180),
            createdAt=datetime.utcnow().isoformat() + 'Z'
        )
        predictions.append(prediction)
    
    return predictions


def generate_appointments(vehicles: List[Vehicle], predictions: List[Prediction]) -> List[Appointment]:
    """
    Generate sample maintenance appointments.
    
    Args:
        vehicles: List of Vehicle objects
        predictions: List of Prediction objects
        
    Returns:
        List of Appointment objects
    """
    appointments = []
    
    # Create appointments for some predictions
    for prediction in random.sample(predictions, min(15, len(predictions))):
        scheduled_date = datetime.fromisoformat(prediction.predictedDate.replace('Z', ''))
        # Schedule before predicted failure
        scheduled_date = scheduled_date - timedelta(days=random.randint(1, 5))
        
        # Map failure type to service type
        service_type_map = {
            'Engine Overheating': 'Cooling System Service',
            'Brake Failure': 'Brake Service',
            'Battery Degradation': 'Battery Replacement',
            'Oil Pressure Drop': 'Oil Change',
            'Transmission Issue': 'Transmission Service',
            'Electrical System Fault': 'Electrical Repair',
            'Cooling System Failure': 'Cooling System Service',
            'Suspension Wear': 'Suspension Repair'
        }
        service_type = service_type_map.get(prediction.failureType, 'Preventive Maintenance')
        
        appointment = Appointment(
            appointmentId=f"APT-{str(uuid.uuid4())[:8].upper()}",
            vehicleId=prediction.vehicleId,
            serviceType=service_type,
            scheduledDate=scheduled_date.isoformat() + 'Z',
            status='Scheduled',
            notes=f"Scheduled due to predicted {prediction.failureType}",
            createdAt=datetime.utcnow().isoformat() + 'Z',
            updatedAt=datetime.utcnow().isoformat() + 'Z'
        )
        appointments.append(appointment)
    
    # Add some random preventive maintenance appointments
    for vehicle in random.sample(vehicles, min(10, len(vehicles))):
        appointment = Appointment(
            appointmentId=f"APT-{str(uuid.uuid4())[:8].upper()}",
            vehicleId=vehicle.vehicleId,
            serviceType=random.choice(SERVICE_TYPES),
            scheduledDate=(datetime.utcnow() + timedelta(days=random.randint(7, 30))).isoformat() + 'Z',
            status='Scheduled',
            notes="Regular maintenance",
            createdAt=datetime.utcnow().isoformat() + 'Z',
            updatedAt=datetime.utcnow().isoformat() + 'Z'
        )
        appointments.append(appointment)
    
    return appointments


def generate_insights(predictions: List[Prediction], vehicles: List[Vehicle]) -> List[InsightData]:
    """
    Generate manufacturing insights by aggregating fault patterns.
    
    Args:
        predictions: List of Prediction objects
        vehicles: List of Vehicle objects
        
    Returns:
        List of InsightData objects with aggregated patterns
    """
    # Group predictions by failure type
    failure_counts: Dict[str, int] = {}
    failure_models: Dict[str, set] = {}
    
    for prediction in predictions:
        failure_type = prediction.failureType
        failure_counts[failure_type] = failure_counts.get(failure_type, 0) + 1
        
        # Find vehicle model
        vehicle = next((v for v in vehicles if v.vehicleId == prediction.vehicleId), None)
        if vehicle:
            if failure_type not in failure_models:
                failure_models[failure_type] = set()
            failure_models[failure_type].add(vehicle.model)
    
    insights = []
    for failure_type, frequency in failure_counts.items():
        # Simulate trend calculation (random for mock data)
        trend_value = round(random.uniform(-20, 20), 1)
        if trend_value > 5:
            trend = 'Increasing'
        elif trend_value < -5:
            trend = 'Decreasing'
        else:
            trend = 'Stable'
        
        insight = InsightData(
            failureType=failure_type,
            frequency=frequency,
            affectedModels=list(failure_models.get(failure_type, [])),
            trend=trend,
            trendPercentage=Decimal(str(abs(trend_value))),
            lastCalculated=datetime.utcnow().isoformat() + 'Z'
        )
        insights.append(insight)
    
    return insights
