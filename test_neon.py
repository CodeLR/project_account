import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    print("❌ DATABASE_URL не найден в .env")
else:
    try:
        engine = create_engine(
            DATABASE_URL,
            pool_pre_ping=True,
        )

        with engine.connect() as connection:
            result = connection.execute(text("SELECT version();"))
            version = result.scalar()

            print("✅ Подключение к Neon успешно!")
            print("PostgreSQL работает.")
            print("Версия сервера:", version.split(",")[0])

        engine.dispose()

    except Exception as error:
        print("❌ Ошибка подключения:")
        print(type(error).__name__)
        print(error)