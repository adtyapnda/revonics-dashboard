"""Data models for ReVonics Dashboard"""
from dataclasses import dataclass, asdict
from typing import List, Literal
from datetime import datetime


@dataclass
class Telemetry:
    """Vehicle telemetry data"""
    engineTemp: float  # Celsius, 60-120
    oilPressure: float  # PSI, 20-80
    brakeWear: float  # Percentage, 0-100
    batteryHealth: float  # Percentage, 0-100

    def to_dict(self):
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict):
        return cls(**data)


@dataclass
class Vehicle:
    """Vehicle data model"""
    vehicleId: str
    model: str
    year: int
    telemetry: Telemetry
    riskScore: float  # 0-100
    lastUpdated: str  # ISO 8601 timestamp

    def to_dict(self):
        data = asdict(self)
        data['telemetry'] = self.telemetry.to_dict()
        return data

    @classmethod
    def from_dict(cls, data: dict):
        telemetry_data = data.pop('telemetry')
        telemetry = Telemetry.from_dict(telemetry_data)
        return cls(telemetry=telemetry, **data)

    def to_dynamodb(self):
        """Convert to DynamoDB item format"""
        return {
            'vehicleId': self.vehicleId,
            'model': self.model,
            'year': self.year,
            'engineTemp': self.telemetry.engineTemp,
            'oilPressure': self.telemetry.oilPressure,
            'brakeWear': self.telemetry.brakeWear,
            'batteryHealth': self.telemetry.batteryHealth,
            'riskScore': self.riskScore,
            'lastUpdated': self.lastUpdated
        }

    @classmethod
    def from_dynamodb(cls, item: dict):
        """Create from DynamoDB item"""
        telemetry = Telemetry(
            engineTemp=item['engineTemp'],
            oilPressure=item['oilPressure'],
            brakeWear=item['brakeWear'],
            batteryHealth=item['batteryHealth']
        )
        return cls(
            vehicleId=item['vehicleId'],
            model=item['model'],
            year=item['year'],
            telemetry=telemetry,
            riskScore=item['riskScore'],
            lastUpdated=item['lastUpdated']
        )


SeverityLevel = Literal['Critical', 'High', 'Medium', 'Low']


@dataclass
class Prediction:
    """Prediction data model"""
    predictionId: str
    vehicleId: str
    failureType: str
    severity: SeverityLevel
    predictedDate: str  # ISO 8601 timestamp
    confidence: float  # Percentage, 0-100
    estimatedDaysUntilFailure: int
    createdAt: str

    def to_dict(self):
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict):
        return cls(**data)

    def to_dynamodb(self):
        """Convert to DynamoDB item format"""
        return asdict(self)

    @classmethod
    def from_dynamodb(cls, item: dict):
        """Create from DynamoDB item"""
        return cls(**item)


AppointmentStatus = Literal['Scheduled', 'Completed', 'Cancelled']


@dataclass
class Appointment:
    """Appointment data model"""
    appointmentId: str
    vehicleId: str
    serviceType: str
    scheduledDate: str  # ISO 8601 timestamp
    status: AppointmentStatus
    notes: str = ""
    createdAt: str = ""
    updatedAt: str = ""

    def to_dict(self):
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict):
        return cls(**data)

    def to_dynamodb(self):
        """Convert to DynamoDB item format"""
        return asdict(self)

    @classmethod
    def from_dynamodb(cls, item: dict):
        """Create from DynamoDB item"""
        return cls(**item)


TrendDirection = Literal['Increasing', 'Stable', 'Decreasing']


@dataclass
class InsightData:
    """Manufacturing insights data model"""
    failureType: str
    frequency: int
    affectedModels: List[str]
    trend: TrendDirection
    trendPercentage: float
    lastCalculated: str = ""

    def to_dict(self):
        return asdict(self)

    @classmethod
    def from_dict(cls, data: dict):
        return cls(**data)

    def to_dynamodb(self):
        """Convert to DynamoDB item format"""
        return asdict(self)

    @classmethod
    def from_dynamodb(cls, item: dict):
        """Create from DynamoDB item"""
        return cls(**item)
