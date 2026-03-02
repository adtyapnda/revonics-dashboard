"""Sample output from mock data generator"""
import sys
sys.path.insert(0, 'src')

from mock_data_generator import generate_vehicle_data, generate_predictions, generate_appointments, generate_insights
import json

# Generate one vehicle
vehicles = generate_vehicle_data(count=1)
vehicle = vehicles[0]

print("=== SAMPLE VEHICLE OUTPUT ===\n")
print(json.dumps(vehicle.to_dict(), indent=2))

print("\n=== DYNAMODB FORMAT ===\n")
print(json.dumps(vehicle.to_dynamodb(), indent=2))

# Generate a few more vehicles to show predictions
print("\n\n=== GENERATING 10 VEHICLES FOR PREDICTIONS ===\n")
vehicles = generate_vehicle_data(count=10)
predictions = generate_predictions(vehicles)

if predictions:
    print(f"Generated {len(predictions)} predictions from {len(vehicles)} vehicles\n")
    print("=== SAMPLE PREDICTION ===\n")
    print(json.dumps(predictions[0].to_dict(), indent=2))

# Generate appointments
appointments = generate_appointments(vehicles, predictions)
if appointments:
    print("\n\n=== SAMPLE APPOINTMENT ===\n")
    print(json.dumps(appointments[0].to_dict(), indent=2))

# Generate insights
insights = generate_insights(predictions, vehicles)
if insights:
    print("\n\n=== SAMPLE INSIGHT ===\n")
    print(json.dumps(insights[0].to_dict(), indent=2))
