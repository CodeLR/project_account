
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from database import get_db
from dependencies import get_current_user
from models.user import User
from models.company import Company
from schemes.company import (
    CompanyCreate,
    CompanyResponse,
    CompanyUpdate,
)

router = APIRouter(prefix="/companies", tags=["Companies"])


def check_company_duplicate(
    db: Session,
    user_id: int,
    name: str,
    country: str,
    website: str | None = None,
    exclude_id: int | None = None,
):
    query = db.query(Company).filter(
        Company.user_id == user_id,
        Company.name.ilike(name),
        Company.country.ilike(country),
    )

    if exclude_id is not None:
        query = query.filter(Company.id != exclude_id)

    if query.first():
        raise HTTPException(
            status_code=409,
            detail="Компания с таким названием и страной уже существует",
        )

    if website:
        website_query = db.query(Company).filter(
            Company.user_id == user_id,
            Company.website == website,
        )

        if exclude_id is not None:
            website_query = website_query.filter(
                Company.id != exclude_id
            )

        if website_query.first():
            raise HTTPException(
                status_code=409,
                detail="Этот сайт уже принадлежит другой компании",
            )


@router.post("/", response_model=CompanyResponse, status_code=201)
def create_company(
    company_data: CompanyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    data = company_data.model_dump()

    if data.get("website") is not None:
        data["website"] = str(data["website"])

    check_company_duplicate(
        db=db,
        user_id=current_user.id,
        name=data["name"],
        country=data["country"],
        website=data.get("website"),
    )

    company = Company(
        **data,
        user_id=current_user.id,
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


@router.get("/", response_model=list[CompanyResponse])
def get_companies(
    country: str | None = None,
    client_grade: str | None = Query(
        default=None,
        pattern=r"^[ABC]$",
    ),
    has_tenders: bool | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Company).filter(
        Company.user_id == current_user.id
    )

    if country:
        query = query.filter(
            Company.country.ilike(country)
        )

    if client_grade:
        query = query.filter(
            Company.client_grade == client_grade
        )

    if has_tenders is not None:
        query = query.filter(
            Company.has_tenders == has_tenders
        )

    return query.order_by(Company.created_at.desc()).all()


@router.get("/{company_id}", response_model=CompanyResponse)
def get_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = db.query(Company).filter(
        Company.id == company_id,
        Company.user_id == current_user.id,
    ).first()

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Компания не найдена",
        )

    return company


@router.put("/{company_id}", response_model=CompanyResponse)
def update_company(
    company_id: int,
    company_data: CompanyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = db.query(Company).filter(
        Company.id == company_id,
        Company.user_id == current_user.id,
    ).first()

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Компания не найдена",
        )

    update_data = company_data.model_dump(exclude_unset=True)

    if "website" in update_data and update_data["website"] is not None:
        update_data["website"] = str(update_data["website"])

    new_name = update_data.get("name", company.name)
    new_country = update_data.get("country", company.country)
    new_website = update_data.get("website", company.website)

    check_company_duplicate(
        db=db,
        user_id=current_user.id,
        name=new_name,
        country=new_country,
        website=new_website,
        exclude_id=company.id,
    )

    for key, value in update_data.items():
        setattr(company, key, value)

    try:
        db.commit()
        db.refresh(company)
        return company

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Ошибка при обновлении компании",
        )


@router.delete("/{company_id}")
def delete_company(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    company = db.query(Company).filter(
        Company.id == company_id,
        Company.user_id == current_user.id,
    ).first()

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Компания не найдена",
        )

    try:
        db.delete(company)
        db.commit()

        return {
            "message": "Компания успешно удалена"
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Ошибка при удалении компании",
        )
