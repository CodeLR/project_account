from pydantic import BaseModel
from pydantic import BaseModel, ConfigDict,HttpUrl,Field,field_validator
import datetime
from dependencies import get_current_user


class CompanyCreate(BaseModel):
    name:str = Field(min_length=2, max_length=150)
    website:HttpUrl | None = None
    country:str = Field(min_length=2, max_length=100)
    industry:str | None = None
    description:str | None = None

    @field_validator("name", "country")
    @classmethod
    def validate_text(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Field cannot be empty or contain only spaces")

        return value


class CompanyResponse(BaseModel):
    id:int
    name:str
    website:str | None = None
    country:str
    industry:str | None = None
    description:str | None = None 
    created_at:datetime.datetime
    model_config = ConfigDict(from_attributes=True)


class CompanyUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    website: HttpUrl | None = None
    country: str | None = Field(default=None, min_length=2, max_length=100)
    industry: str | None = None
    description: str | None = None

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
    industry: str
    description: str
    steel_demand: str