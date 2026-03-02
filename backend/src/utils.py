"""Utility functions for Lambda handlers"""
import json
import os
from decimal import Decimal
from typing import Any, Dict


class DecimalEncoder(json.JSONEncoder):
    """Custom JSON encoder for Decimal types"""
    def default(self, obj):
        if isinstance(obj, Decimal):
            return float(obj)
        return super().default(obj)


def get_table_name(table_env_var: str) -> str:
    """Get DynamoDB table name from environment variable"""
    return os.environ.get(table_env_var, '')


def create_response(status_code: int, body: Any, headers: Dict[str, str] = None) -> Dict:
    """Create API Gateway response"""
    default_headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    }
    
    if headers:
        default_headers.update(headers)
    
    return {
        'statusCode': status_code,
        'headers': default_headers,
        'body': json.dumps(body, cls=DecimalEncoder) if not isinstance(body, str) else body
    }


def create_error_response(status_code: int, error_code: str, message: str, details: Dict = None) -> Dict:
    """Create error response"""
    error_body = {
        'error': {
            'code': error_code,
            'message': message,
            'details': details or {}
        }
    }
    return create_response(status_code, error_body)


def parse_query_params(event: Dict) -> Dict[str, str]:
    """Parse query string parameters from API Gateway event"""
    return event.get('queryStringParameters') or {}


def parse_path_params(event: Dict) -> Dict[str, str]:
    """Parse path parameters from API Gateway event"""
    return event.get('pathParameters') or {}


def parse_body(event: Dict) -> Dict:
    """Parse JSON body from API Gateway event"""
    body = event.get('body', '{}')
    if isinstance(body, str):
        try:
            return json.loads(body)
        except json.JSONDecodeError:
            return {}
    return body
