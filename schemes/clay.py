
from pydantic import BaseModel, Field, field_validator


class ClaySearchRequest(BaseModel):
    country: str = Field(default="Russia", min_length=2, max_length=100)

    industries: list[str] = Field(
        default=["Construction"],
        min_length=1
    )

    company_sizes: list[str] | None = None

    limit: int = Field(default=10, ge=1, le=50)

    @field_validator("country")
    @classmethod
    def validate_country(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Страна не может быть пустой")

        return value

    @field_validator("industries")
    @classmethod
    def validate_industries(cls, value):
        industries = [industry.strip() for industry in value]

        if any(not industry for industry in industries):
            raise ValueError("Название отрасли не может быть пустым")

        return industries

    @field_validator("company_sizes")
    @classmethod
    def validate_company_sizes(cls, value):
        if value is None:
            return value

        allowed_sizes = {
            "1",
            "2-10",
            "11-50",
            "51-200",
            "201-500",
            "501-1,000",
            "1,001-5,000",
            "5,001-10,000",
            "10,001+"
        }

        invalid_sizes = set(value) - allowed_sizes

        if invalid_sizes:
            raise ValueError(
                f"Недопустимые размеры компаний: {invalid_sizes}"
            )

        return value


class ClayCompanySaveRequest(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    website: str | None = Field(default=None, max_length=500)
    country: str = Field(min_length=2, max_length=100)
    industry: str | None = Field(default=None, max_length=150)
    description: str | None = None
    domain: str | None = Field(default=None, max_length=500)

    @field_validator("name", "country")
    @classmethod
    def validate_required_fields(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Поле не может быть пустым")

        return value