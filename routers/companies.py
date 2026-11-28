from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.company import Company
from schemes.company import CompanyCreate,CompanyResponse,CompanyUpdate
from sqlalchemy import and_
from sqlalchemy.exc import SQLAlchemyError



router = APIRouter(
    prefix="/companies",
    tags=["Companies"]
)


@router.post("/", response_model=CompanyResponse, status_code=201)
def create_company(company_data: CompanyCreate, db: Session = Depends(get_db)):
    company_data_dict = company_data.model_dump()

    if company_data_dict.get("website") is not None:
        company_data_dict["website"] = str(company_data_dict["website"])

    company = Company(**company_data_dict)

    # Проверяем совпадение названия и страны
    existing_company = db.query(Company).filter(and_(Company.name == company_data.name,Company.country == company_data.country)).first()

    if existing_company:
        raise HTTPException(status_code=409,detail="The company(name,country) is already in the database!")

    # Проверяем сайт, только если он указан
    if company_data.website is not None:
        existing_company = db.query(Company).filter(Company.website == str(company_data.website)).first()

        if existing_company:
            raise HTTPException(status_code=409,detail="The company(Website) is already in the database!")

    # Сохраняем новую компанию
    try:
        db.add(company)
        db.commit()
        db.refresh(company)
        return company
    except SQLAlchemyError:
        db.rollback()
        raise


@router.get("/",response_model=list[CompanyResponse])
def get_companies(country:str | None = None,db:Session=Depends(get_db)):
    if country is None:
        all_result_companies=db.query(Company).all()
        return all_result_companies
    else:
        all_result_companies=db.query(Company).filter(Company.country.ilike(country)).all()
        return all_result_companies
    
@router.put("/{company_id}", response_model=CompanyResponse)
def update_company(company_id: int,company_data: CompanyUpdate,db: Session = Depends(get_db)):
    company = db.query(Company).filter(Company.id == company_id).first()

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found"
        )

    update_data = company_data.model_dump(exclude_unset=True)

    if update_data.get("website") is not None:
        website = str(update_data["website"])

        existing_company = db.query(Company).filter(Company.website == website,Company.id != company_id).first()
    
        if existing_company:
            raise HTTPException(
                status_code=409,
                detail="This website already belongs to another company"
            )

    for key, value in update_data.items():
        if key == "website" and value is not None:
            value = str(value)

        setattr(company, key, value)


    db.commit()
    db.refresh(company)

    return company

@router.delete("/{company_id}")
def delete_company(company_id:int,db:Session=Depends(get_db)):
    company=db.query(Company).filter(Company.id == company_id).first()
    if company is None:
        raise HTTPException(status_code = 404,detail="Company not found")

    db.delete(company)
    db.commit()

    return {"message": "Company deleted successfully"}