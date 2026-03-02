"""Input validation for API requests"""
from typing import Dict, List, Any


def validate_appointment_data(data: Dict[str, Any]) -> tuple[bool, str]:
    """
    Validate appointment data.
    Returns (is_valid, error_message)
    """
    required_fields = ['vehicleId', 'serviceType', 'scheduledDate']
    
    for field in required_fields:
        if field not in data or not data[field]:
            return False, f'Missing or empty required field: {field}'
    
    # Validate vehicleId format
    if not isinstance(data['vehicleId'], str) or len(data['vehicleId']) < 3:
        return False, 'Invalid vehicleId format'
    
    # Validate serviceType
    if not isinstance(data['serviceType'], str) or len(data['serviceType']) < 3:
        return False, 'Invalid serviceType'
    
    # Validate scheduledDate (basic ISO format check)
    if not isinstance(data['scheduledDate'], str):
        return False, 'scheduledDate must be a string in ISO 8601 format'
    
    # Validate status if provided
    if 'status' in data:
        valid_statuses = ['Scheduled', 'Completed', 'Cancelled']
        if data['status'] not in valid_statuses:
            return False, f'Invalid status. Must be one of: {", ".join(valid_statuses)}'
    
    return True, ''


def validate_query_params(params: Dict[str, str], allowed_params: List[str]) -> tuple[bool, str]:
    """
    Validate query parameters.
    Returns (is_valid, error_message)
    """
    for param in params.keys():
        if param not in allowed_params:
            return False, f'Invalid query parameter: {param}'
    
    return True, ''


def validate_risk_threshold(value: str) -> tuple[bool, str]:
    """
    Validate risk threshold parameter.
    Returns (is_valid, error_message)
    """
    try:
        threshold = float(value)
        if threshold < 0 or threshold > 100:
            return False, 'riskThreshold must be between 0 and 100'
        return True, ''
    except ValueError:
        return False, 'riskThreshold must be a number'


def validate_severity(value: str) -> tuple[bool, str]:
    """
    Validate severity parameter.
    Returns (is_valid, error_message)
    """
    valid_severities = ['Critical', 'High', 'Medium', 'Low']
    if value not in valid_severities:
        return False, f'Invalid severity. Must be one of: {", ".join(valid_severities)}'
    return True, ''
