"""Lambda handler functions for ReVonics Dashboard"""
import json
import boto3
from datetime import datetime
from typing import List
from utils import (
    get_table_name, create_response, create_error_response,
    parse_query_params
)
from models import Vehicle

dynamodb = boto3.resource('dynamodb')


def vehicles_handler(event, context):
    """
    Handler for vehicle data endpoint.
    GET /api/vehicles?riskThreshold=50&sortBy=riskScore&sortOrder=desc
    """
    try:
        from validation import validate_risk_threshold
        
        # Get query parameters
        params = parse_query_params(event)
        
        # Validate risk threshold if provided
        if 'riskThreshold' in params:
            is_valid, error_msg = validate_risk_threshold(params['riskThreshold'])
            if not is_valid:
                return create_error_response(400, 'INVALID_PARAMETER', error_msg)
        
        risk_threshold = float(params.get('riskThreshold', 0))
        sort_by = params.get('sortBy', 'vehicleId')
        sort_order = params.get('sortOrder', 'asc')
        
        # Get table
        table_name = get_table_name('VEHICLES_TABLE')
        table = dynamodb.Table(table_name)
        
        # Scan table
        response = table.scan()
        items = response.get('Items', [])
        
        # Convert to Vehicle objects
        vehicles = []
        for item in items:
            try:
                vehicle = Vehicle.from_dynamodb(item)
                vehicles.append(vehicle)
            except Exception as e:
                print(f"Error parsing vehicle: {e}")
                continue
        
        # Filter by risk threshold
        if risk_threshold > 0:
            vehicles = [v for v in vehicles if v.riskScore >= risk_threshold]
        
        # Sort vehicles
        reverse = sort_order.lower() == 'desc'
        if sort_by == 'riskScore':
            vehicles.sort(key=lambda v: v.riskScore, reverse=reverse)
        elif sort_by == 'model':
            vehicles.sort(key=lambda v: v.model, reverse=reverse)
        elif sort_by == 'year':
            vehicles.sort(key=lambda v: v.year, reverse=reverse)
        elif sort_by in ['engineTemp', 'oilPressure', 'brakeWear', 'batteryHealth']:
            vehicles.sort(key=lambda v: getattr(v.telemetry, sort_by), reverse=reverse)
        else:
            vehicles.sort(key=lambda v: v.vehicleId, reverse=reverse)
        
        # Convert to dict format
        vehicles_data = [v.to_dict() for v in vehicles]
        
        return create_response(200, {
            'vehicles': vehicles_data,
            'timestamp': datetime.utcnow().isoformat() + 'Z'
        })
        
    except ValueError as e:
        return create_error_response(400, 'INVALID_PARAMETER', str(e))
    except Exception as e:
        print(f"Error in vehicles_handler: {e}")
        return create_error_response(500, 'INTERNAL_ERROR', 'An error occurred while fetching vehicles')

def predictions_handler(event, context):
    """
    Handler for predictions endpoint.
    GET /api/predictions?severity=Critical&sortBy=predictedDate
    """
    try:
        from validation import validate_severity
        
        # Get query parameters
        params = parse_query_params(event)
        severity = params.get('severity', '')
        
        # Validate severity if provided
        if severity:
            is_valid, error_msg = validate_severity(severity)
            if not is_valid:
                return create_error_response(400, 'INVALID_PARAMETER', error_msg)
        
        sort_by = params.get('sortBy', 'predictedDate')
        
        # Get table
        table_name = get_table_name('PREDICTIONS_TABLE')
        table = dynamodb.Table(table_name)
        
        # Query or scan based on severity filter
        if severity:
            # Use GSI for severity filtering
            response = table.query(
                IndexName='severity-index',
                KeyConditionExpression='severity = :sev',
                ExpressionAttributeValues={':sev': severity}
            )
        else:
            # Scan all predictions
            response = table.scan()
        
        items = response.get('Items', [])
        
        # Convert to Prediction objects
        from models import Prediction
        predictions = []
        for item in items:
            try:
                prediction = Prediction.from_dynamodb(item)
                predictions.append(prediction)
            except Exception as e:
                print(f"Error parsing prediction: {e}")
                continue
        
        # Sort predictions
        if sort_by == 'predictedDate':
            predictions.sort(key=lambda p: p.predictedDate)
        elif sort_by == 'severity':
            severity_order = {'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3}
            predictions.sort(key=lambda p: severity_order.get(p.severity, 4))
        elif sort_by == 'confidence':
            predictions.sort(key=lambda p: p.confidence, reverse=True)
        
        # Convert to dict format
        predictions_data = [p.to_dict() for p in predictions]
        
        return create_response(200, {
            'predictions': predictions_data,
            'timestamp': datetime.utcnow().isoformat() + 'Z'
        })
        
    except Exception as e:
        print(f"Error in predictions_handler: {e}")
        return create_error_response(500, 'INTERNAL_ERROR', 'An error occurred while fetching predictions')

def appointments_handler(event, context):
    """
    Handler for appointments endpoint.
    GET /api/appointments
    POST /api/appointments
    PUT /api/appointments/{id}
    DELETE /api/appointments/{id}
    """
    try:
        from models import Appointment
        from utils import parse_body, parse_path_params
        import uuid
        
        method = event.get('httpMethod', 'GET')
        table_name = get_table_name('APPOINTMENTS_TABLE')
        table = dynamodb.Table(table_name)
        
        # GET - Retrieve appointments
        if method == 'GET':
            params = parse_query_params(event)
            vehicle_id = params.get('vehicleId', '')
            start_date = params.get('startDate', '')
            end_date = params.get('endDate', '')
            
            if vehicle_id:
                # Query by vehicle ID using GSI
                response = table.query(
                    IndexName='vehicleId-index',
                    KeyConditionExpression='vehicleId = :vid',
                    ExpressionAttributeValues={':vid': vehicle_id}
                )
            else:
                # Scan all appointments
                response = table.scan()
            
            items = response.get('Items', [])
            appointments = [Appointment.from_dynamodb(item) for item in items]
            
            # Filter by date range if provided
            if start_date:
                appointments = [a for a in appointments if a.scheduledDate >= start_date]
            if end_date:
                appointments = [a for a in appointments if a.scheduledDate <= end_date]
            
            appointments_data = [a.to_dict() for a in appointments]
            return create_response(200, {'appointments': appointments_data})
        
        # POST - Create appointment
        elif method == 'POST':
            from validation import validate_appointment_data
            
            body = parse_body(event)
            
            # Validate appointment data
            is_valid, error_msg = validate_appointment_data(body)
            if not is_valid:
                return create_error_response(400, 'INVALID_INPUT', error_msg)
            
            appointment = Appointment(
                appointmentId=f"APT-{str(uuid.uuid4())[:8].upper()}",
                vehicleId=body['vehicleId'],
                serviceType=body['serviceType'],
                scheduledDate=body['scheduledDate'],
                status=body.get('status', 'Scheduled'),
                notes=body.get('notes', ''),
                createdAt=datetime.utcnow().isoformat() + 'Z',
                updatedAt=datetime.utcnow().isoformat() + 'Z'
            )
            
            table.put_item(Item=appointment.to_dynamodb())
            return create_response(201, {'appointment': appointment.to_dict()})
        
        # PUT - Update appointment
        elif method == 'PUT':
            path_params = parse_path_params(event)
            appointment_id = path_params.get('id', '')
            
            if not appointment_id:
                return create_error_response(400, 'MISSING_ID', 'Appointment ID is required')
            
            body = parse_body(event)
            
            # Get existing appointment
            response = table.get_item(Key={'appointmentId': appointment_id})
            if 'Item' not in response:
                return create_error_response(404, 'NOT_FOUND', 'Appointment not found')
            
            existing = Appointment.from_dynamodb(response['Item'])
            
            # Update fields
            existing.vehicleId = body.get('vehicleId', existing.vehicleId)
            existing.serviceType = body.get('serviceType', existing.serviceType)
            existing.scheduledDate = body.get('scheduledDate', existing.scheduledDate)
            existing.status = body.get('status', existing.status)
            existing.notes = body.get('notes', existing.notes)
            existing.updatedAt = datetime.utcnow().isoformat() + 'Z'
            
            table.put_item(Item=existing.to_dynamodb())
            return create_response(200, {'appointment': existing.to_dict()})
        
        # DELETE - Cancel appointment
        elif method == 'DELETE':
            path_params = parse_path_params(event)
            appointment_id = path_params.get('id', '')
            
            if not appointment_id:
                return create_error_response(400, 'MISSING_ID', 'Appointment ID is required')
            
            table.delete_item(Key={'appointmentId': appointment_id})
            return create_response(200, {'message': 'Appointment deleted successfully'})
        
        else:
            return create_error_response(405, 'METHOD_NOT_ALLOWED', f'Method {method} not allowed')
            
    except Exception as e:
        print(f"Error in appointments_handler: {e}")
        return create_error_response(500, 'INTERNAL_ERROR', 'An error occurred while processing appointment')

def insights_handler(event, context):
    """
    Handler for insights endpoint.
    GET /api/insights?model=Tesla&startDate=2026-01-01&endDate=2026-12-31
    """
    try:
        from models import InsightData
        
        params = parse_query_params(event)
        model_filter = params.get('model', '')
        start_date = params.get('startDate', '')
        end_date = params.get('endDate', '')
        
        # Get insights table
        table_name = get_table_name('INSIGHTS_TABLE')
        table = dynamodb.Table(table_name)
        
        # Scan insights
        response = table.scan()
        items = response.get('Items', [])
        
        # Convert to InsightData objects
        insights = []
        for item in items:
            try:
                insight = InsightData.from_dynamodb(item)
                insights.append(insight)
            except Exception as e:
                print(f"Error parsing insight: {e}")
                continue
        
        # Filter by model if provided
        if model_filter:
            insights = [i for i in insights if model_filter in i.affectedModels]
        
        # Filter by date range if provided (based on lastCalculated)
        if start_date:
            insights = [i for i in insights if i.lastCalculated >= start_date]
        if end_date:
            insights = [i for i in insights if i.lastCalculated <= end_date]
        
        # Convert to dict format
        insights_data = [i.to_dict() for i in insights]
        
        return create_response(200, {
            'insights': insights_data,
            'timestamp': datetime.utcnow().isoformat() + 'Z'
        })
        
    except Exception as e:
        print(f"Error in insights_handler: {e}")
        return create_error_response(500, 'INTERNAL_ERROR', 'An error occurred while fetching insights')

def mock_data_handler(event, context):
    """
    Handler for mock data generation endpoint.
    POST /api/generate-data
    Body: { "vehicleCount": 50 }
    """
    try:
        from mock_data_generator import (
            generate_vehicle_data, generate_predictions,
            generate_appointments, generate_insights
        )
        
        raw_body = event.get('body') or '{}'
        body = json.loads(raw_body)
        vehicle_count = int(body.get('vehicleCount', 50))
        
        # Generate mock data
        vehicles = generate_vehicle_data(vehicle_count)
        predictions = generate_predictions(vehicles)
        appointments = generate_appointments(vehicles, predictions)
        insights = generate_insights(predictions, vehicles)
        
        # Get table references
        vehicles_table = dynamodb.Table(get_table_name('VEHICLES_TABLE'))
        predictions_table = dynamodb.Table(get_table_name('PREDICTIONS_TABLE'))
        appointments_table = dynamodb.Table(get_table_name('APPOINTMENTS_TABLE'))
        insights_table = dynamodb.Table(get_table_name('INSIGHTS_TABLE'))
        
        # Batch write vehicles
        with vehicles_table.batch_writer() as batch:
            for vehicle in vehicles:
                batch.put_item(Item=vehicle.to_dynamodb())
        
        # Batch write predictions
        with predictions_table.batch_writer() as batch:
            for prediction in predictions:
                batch.put_item(Item=prediction.to_dynamodb())
        
        # Batch write appointments
        with appointments_table.batch_writer() as batch:
            for appointment in appointments:
                batch.put_item(Item=appointment.to_dynamodb())
        
        # Batch write insights
        with insights_table.batch_writer() as batch:
            for insight in insights:
                batch.put_item(Item=insight.to_dynamodb())
        
        return create_response(200, {
            'message': 'Mock data generated successfully',
            'vehiclesGenerated': len(vehicles),
            'predictionsGenerated': len(predictions),
            'appointmentsGenerated': len(appointments),
            'insightsGenerated': len(insights)
        })
        
    except ValueError as e:
        return create_error_response(400, 'INVALID_PARAMETER', str(e))
    except Exception as e:
        print(f"Error in mock_data_handler: {e}")
        return create_error_response(500, 'INTERNAL_ERROR', 'An error occurred while generating mock data')
