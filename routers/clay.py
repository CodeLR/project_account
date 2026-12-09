
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from services.clay_service import search_companies, normalize_website
from dependencies import get_current_user
from models.user import User
from schemes.clay import ClaySearchRequest, ClayCompanySaveRequest
from database import get_db
from models.company import Company


router = APIRouter(prefix="/clay", tags=["Clay"])


def get_client_grade(metal_potential, purchase_potential):
    metal = (metal_potential or "").lower()
    purchase = (purchase_potential or "").lower()

    if (
        "высокий" in metal
        and "высокий" in purchase
    ):
        return "A"

    if (
        "высокий" in metal
        or "средний" in metal
        or "высокий" in purchase
        or "средний" in purchase
    ):
        return "B"

    return "C"


def save_company_assessment(company, company_data):
    metal_potential = company_data.get("metal_potential")
    purchase_potential = company_data.get("purchase_potential")
    purchase_reason = company_data.get("purchase_reason")

    company.metal_potential = metal_potential
    company.purchase_potential = purchase_potential
    company.purchase_reason = purchase_reason

    company.client_grade = get_client_grade(
        metal_potential,
        purchase_potential,
    )

    company.last_analyzed_at = datetime.now(timezone.utc)


@router.post("/companies")
def get_clay_companies(
    search_data: ClaySearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        companies = search_companies(
            country=search_data.country,
            industries=search_data.industries,
            company_sizes=search_data.company_sizes,
            limit=search_data.limit,
        )

        saved_count = 0
        updated_count = 0
        skipped_count = 0

        for company_data in companies:
            company_name = company_data.get("name")

            if not company_name:
                skipped_count += 1
                continue

            company_country = (
                company_data.get("country")
                or search_data.country
            )

            website = normalize_website(
                company_data.get("domain")
            )

            existing_company = db.query(Company).filter(
                Company.user_id == current_user.id,
                Company.name.ilike(company_name),
                Company.country.ilike(company_country),
            ).first()

            if existing_company:
                save_company_assessment(
                    existing_company,
                    company_data,
                )

                if company_data.get("description"):
                    existing_company.description = company_data["description"]

                if website and not existing_company.website:
                    existing_company.website = website

                if company_data.get("industry"):
                    existing_company.industry = company_data["industry"]

                updated_count += 1
                continue

            company = Company(
                user_id=current_user.id,
                name=company_name,
                website=website,
                country=company_country,
                industry=company_data.get("industry"),
                description=company_data.get("description"),
            )

            save_company_assessment(company, company_data)

            db.add(company)
            saved_count += 1

        db.commit()

        return {
            "total": len(companies),
            "saved": saved_count,
            "updated": updated_count,
            "skipped": skipped_count,
            "companies": companies,
        }

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=502,
            detail=f"Ошибка при поиске или сохранении компаний: {str(error)}",
        )


@router.post("/save-company", status_code=201)
def save_clay_company(
    company_data: ClayCompanySaveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_company = db.query(Company).filter(
        Company.user_id == current_user.id,
        Company.name.ilike(company_data.name),
        Company.country.ilike(company_data.country),
    ).first()

    if existing_company:
        raise HTTPException(
            status_code=409,
            detail="Компания уже сохранена",
        )

    website = normalize_website(
        company_data.domain or company_data.website
    )

    company = Company(
        user_id=current_user.id,
        name=company_data.name,
        website=website,
        country=company_data.country,
        industry=company_data.industry,
        description=company_data.description,
    )

    try:
        db.add(company)
        db.commit()
        db.refresh(company)

        return company

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Ошибка при сохранении компании",
        )
