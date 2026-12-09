
from pydantic import BaseModel, ConfigDict, HttpUrl, Field, field_validator
from datetime import datetime


class CompanyCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    website: HttpUrl | None = None
    country: str = Field(min_length=2, max_length=100)
    industry: str | None = None
    description: str | None = None

    @field_validator("name", "country")
    @classmethod
    def validate_text(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Field cannot be empty or contain only spaces")
        return value


class CompanyResponse(BaseModel):
    id: int
    name: str
    website: str | None = None
    country: str
    industry: str | None = None
    description: str | None = None

    metal_potential: str | None = None
    purchase_potential: str | None = None
    purchase_reason: str | None = None
    client_grade: str | None = None
    last_analyzed_at: datetime | None = None

    has_tenders: bool = False
    tender_count: int = 0

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CompanyUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    website: HttpUrl | None = None
    country: str | None = Field(default=None, min_length=2, max_length=100)
    industry: str | None = None
    description: str | None = None

    metal_potential: str | None = None
    purchase_potential: str | None = None
    purchase_reason: str | None = None
    client_grade: str | None = Field(default=None,pattern=r"^[ABC]$")
    @field_validator("name", "country")
    @classmethod
    def validate_text(cls, value):
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("Field cannot be empty or contain only spaces")

        return value


class AICompanyAnalysis(BaseModel):
    name: str
    country: str
    industry: str | None = None
    description: str | None = None
    steel_demand: str
    metal_potential: str | None = None
    purchase_potential: str | None = None
    purchase_reason: str | None = None
    client_grade: str | None = None
