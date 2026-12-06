
import requests
from config import CLAY_API_KEY

def normalize_website(domain):
    if not domain:
        return None

    domain = domain.strip()

    if not domain:
        return None

    if not domain.startswith(("http://", "https://")):
        domain = "https://" + domain

    return domain


def qualify_company(name, description, industry=None):
    name = (name or "").lower()
    description = (description or "").lower()

    text = name + " " + description
    industry = (industry or "").lower()
    text = text + " " + industry

    if len(description.strip()) < 50 or "lorem ipsum" in description:
        return "Недостаточно данных"

    excluded_words = [
        "former ",
        "ceased operations",
        "exit both markets",
        "ceased all exports",
        "вышла с рынка",
        "прекратила деятельность",
        "ликвидирована"
    ]

    if any(word in text for word in excluded_words):
        return "Исключить"

    
    high_words = [
    "metallurgy",
    "metal structures",
    "steel production",
    "metal manufacturing",
    "heavy industry",
    "industrial plants",
    "industrial construction",
    "oil and gas",
    "pipeline",
    "industrial machinery",
    "machinery manufacturing",
    "equipment manufacturing",
    "metal products",
    "fabricated metal",
    "steel structures",
    "boilers",
    "tanks manufacturing",
    "mining equipment",
    "aluminium manufacturing",
    "алюминиев",
    "металлоконструкц",
    "металлург",
    "металлообработ",
    "нефтегаз",
    "трубопровод",
    "промышленн",
    "завод",
    "фабрик",
    "горнодобывающ",
    "машиностроен",
    "станкостроен",
    "производство оборудования",
    "металлические изделия",
    "стальные конструкции",
    "котельное оборудование",
    "резервуар",
    "горное оборудование"
    ]


    if any(word in text for word in high_words):
        return "Высокий потенциал"

    medium_words = [
        "construction",
        "engineering",
        "installation",
        "infrastructure",
        "factory",
        "строительств",
        "проектирован",
        "генеральный подрядчик",
        "коммерческая недвижимость",
        "монтаж",
        "девелопмент"
    ]

    if any(word in text for word in medium_words):
        return "Средний потенциал"

    return "Низкий потенциал"

def qualify_purchase_potential(name, description, industry=None):
    text = " ".join([
        name or "",
        description or "",
        industry or ""
    ]).lower()

    high_words = [
        "steel structures",
        "metal structures",
        "metal manufacturing",
        "fabricated metal",
        "steel production",
        "metal products",
        "industrial machinery",
        "equipment manufacturing",
        "pipe manufacturing",
        "boilers",
        "tanks manufacturing",
        "металлоконструкц",
        "металлообработ",
        "металлические изделия",
        "стальные конструкции",
        "производство труб",
        "производство оборудования",
        "машиностроен",
        "котельное оборудование",
        "резервуар"
    ]

    medium_words = [
        "industrial construction",
        "oil and gas",
        "pipeline",
        "civil engineering",
        "infrastructure",
        "construction",
        "строительств",
        "нефтегаз",
        "трубопровод",
        "инфраструктур",
        "генеральный подрядчик",
        "монтаж"
    ]

    if any(word in text for word in high_words):
        return "Высокий"

    if any(word in text for word in medium_words):
        return "Средний"

    return "Низкий"


def explain_purchase_potential(name, description, industry=None):
    text = " ".join([
        name or "",
        description or "",
        industry or ""
    ]).lower()

    high_words = [
        "steel structures",
        "metal structures",
        "metal manufacturing",
        "fabricated metal",
        "steel production",
        "industrial machinery",
        "equipment manufacturing",
        "металлоконструкц",
        "металлообработ",
        "стальные конструкции",
        "производство оборудования",
        "машиностроен"
    ]

    medium_words = [
        "industrial construction",
        "oil and gas",
        "pipeline",
        "civil engineering",
        "infrastructure",
        "construction",
        "строительств",
        "нефтегаз",
        "трубопровод",
        "инфраструктур",
        "монтаж"
    ]

    for word in high_words:
        if word in text:
            return f"Найдена связь с производством металла: {word}"

    for word in medium_words:
        if word in text:
            return f"Найдена связь со строительством или инфраструктурой: {word}"

    return "Не найдены явные признаки закупки стали"

INDUSTRY_MAPPING = {
    "Металлургия": "Iron and Steel Manufacturing",
    "Строительство": "Construction",
    "Машиностроение": "Machinery Manufacturing",
    "Логистика": "Transportation, Logistics, Supply Chain and Storage",
    "Энергетика": "Utilities",
    "Ритейл": "Retail",
    "IT": "IT Services and IT Consulting",

    "Iron and Steel Manufacturing": "Iron and Steel Manufacturing",
    "Construction": "Construction",
    "Machinery Manufacturing": "Machinery Manufacturing",
    "Transportation, Logistics, Supply Chain and Storage": "Transportation, Logistics, Supply Chain and Storage",
    "Utilities": "Utilities",
    "Retail": "Retail",
    "IT Services and IT Consulting": "IT Services and IT Consulting",
}

def search_companies(country="Russia",industries=None,company_sizes=None,limit=10):
    if not CLAY_API_KEY:
        raise RuntimeError("CLAY_API_KEY не настроен")

    headers = {
        "clay-api-key": CLAY_API_KEY,
        "Content-Type": "application/json"
    }

    if industries is None:
        industries = ["Construction"]

    unknown_industries = [
    industry for industry in industries
    if industry not in INDUSTRY_MAPPING]

    if unknown_industries:
        raise ValueError(
        f"Нет перевода для отраслей: {unknown_industries}")

    mapped_industries = [
        INDUSTRY_MAPPING[industry]
    for industry in industries]

    industries_query = ", ".join(
        f'"{industry}"' for industry in mapped_industries)

    size_filter = ""

    if company_sizes:
        sizes_query = ", ".join(
            f'"{size}"' for size in company_sizes
        )
        size_filter = f"\n        and company_size in ({sizes_query})"

    query = f"""
        select from companies
    where
        locations.any(
            is_headquarters = true
            and country_name = "{country}"
        )
        and industry in (
            {industries_query}
        ){size_filter}
"""

    # Создаём новый поиск
    create_response = requests.post(
        "https://api.clay.com/public/v0/search/query-mode",
        headers=headers,
        json={"query": query},
        timeout=30
    )

    if not create_response.ok:
        raise RuntimeError(
        f"Clay search creation failed ({create_response.status_code}): "
        f"{create_response.text}"
    )

    search_id = create_response.json()["search_id"]

    # Получаем компании
    run_response = requests.post(
        f"https://api.clay.com/public/v0/search/query-mode/{search_id}/run",
        headers=headers,
        json={"limit": limit},
        timeout=30
    )

    if not run_response.ok:
        raise RuntimeError(
        f"Clay search run failed ({run_response.status_code}): "
        f"{run_response.text}"
    )
    print("CLAY QUERY:", query)
    print("CLAY SEARCH ID:", search_id)

    companies = run_response.json()["data"]

    # Добавляем оценку потенциала
    for company in companies:
        description = company.get("description", "")
        company["metal_potential"] = qualify_company(company.get("name"),description,company.get("industry"))
        company["purchase_potential"] = qualify_purchase_potential(company.get("name"),description,company.get("industry"))
        company["purchase_reason"] = explain_purchase_potential(company.get("name"),description,company.get("industry"))


    return companies
