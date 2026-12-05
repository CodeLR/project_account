
from fastapi import APIRouter, HTTPException, Depends
from services.clay_service import search_companies, normalize_website
from dependencies import get_current_user
from models.user import User
from schemes.clay import ClaySearchRequest, ClayCompanySaveRequest
from database import get_db
from sqlalchemy.orm import Session
from models.company import Company
from sqlalchemy.exc import SQLAlchemyError

router = APIRouter(prefix="/clay", tags=["Clay"])


@router.post("/companies")
def get_clay_companies(
    search_data: ClaySearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        companies = search_companies(
            country=search_data.country,
            industries=search_data.industries,
            company_sizes=search_data.company_sizes,
            limit=search_data.limit
        )

        saved_count = 0
        skipped_count = 0

        for company_data in companies:
            existing_company = db.query(Company).filter(
                Company.user_id == current_user.id,
                Company.name == company_data.get("name"),
                Company.country == (
                    company_data.get("country") or search_data.country
                )
            ).first()

            if existing_company:
                skipped_count += 1
                continue

            company = Company(
                user_id=current_user.id,
                name=company_data.get("name"),
                website=normalize_website(company_data.get("domain")),
                country=company_data.get("country") or search_data.country,
                industry=company_data.get("industry"),
                description=company_data.get("description")
            )

            db.add(company)
            saved_count += 1

        db.commit()

        return {
            "total": len(companies),
            "saved": saved_count,
            "skipped_duplicates": skipped_count,
            "companies": companies
        }

    except Exception as error:
        db.rollback()
        raise HTTPException(
            status_code=502,
            detail=f"Ошибка при поиске или сохранении компаний: {str(error)}"
        )

@router.post("/save-company", status_code=201)
def save_clay_company(
    company_data: ClayCompanySaveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_company = db.query(Company).filter(
        Company.user_id == current_user.id,
        Company.name == company_data.name,
        Company.country == company_data.country
    ).first()

    if existing_company:
        raise HTTPException(
            status_code=409,
            detail="Компания уже сохранена"
        )

    company = Company(
        user_id=current_user.id,
        name=company_data.name,
        website=normalize_website(
        company_data.domain or company_data.website),
        country=company_data.country,
        industry=company_data.industry,
        description=company_data.description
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
            detail="Ошибка при сохранении компании"
        )
