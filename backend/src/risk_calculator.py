"""Risk score calculation for vehicle telemetry"""
from decimal import Decimal


def calculate_risk_score(telemetry: dict) -> Decimal:
    """
    Calculate risk score based on vehicle telemetry data.
    
    Algorithm:
    - Engine temp: risk increases above 100°C
    - Oil pressure: risk increases below 30 PSI
    - Brake wear: risk increases above 70%
    - Battery health: risk increases below 50%
    
    Args:
        telemetry: Dictionary with keys engineTemp, oilPressure, brakeWear, batteryHealth
        
    Returns:
        Risk score between 0 and 100 as Decimal
    """
    risk = Decimal('0.0')
    
    # Convert telemetry values to Decimal if they aren't already
    engine_temp = Decimal(str(telemetry['engineTemp']))
    oil_pressure = Decimal(str(telemetry['oilPressure']))
    brake_wear = Decimal(str(telemetry['brakeWear']))
    battery_health = Decimal(str(telemetry['batteryHealth']))
    
    # Engine temp: risk increases above 100°C
    if engine_temp > Decimal('100'):
        risk += (engine_temp - Decimal('100')) * Decimal('2')
    
    # Oil pressure: risk increases below 30 PSI
    if oil_pressure < Decimal('30'):
        risk += (Decimal('30') - oil_pressure) * Decimal('1.5')
    
    # Brake wear: risk increases above 70%
    if brake_wear > Decimal('70'):
        risk += (brake_wear - Decimal('70'))
    
    # Battery health: risk increases below 50%
    if battery_health < Decimal('50'):
        risk += (Decimal('50') - battery_health) * Decimal('0.8')
    
    # Bound between 0 and 100
    return min(Decimal('100.0'), max(Decimal('0.0'), risk))
