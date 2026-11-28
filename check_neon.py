
from pathlib import Path

from dotenv import load_dotenv, find_dotenv
from sqlalchemy import create_engine, text
import os

# 1. Находим и загружаем .env
env_path = find_dotenv()

print("Рабочая папка:", Path.cwd())
print(".env найден:", bool(env_path))

if not env_path:
    raise FileNotFoundError("Файл .env не найден")

load_dotenv(env_path, override=True)

# 2. Получаем адрес базы Neon
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL не найден в .env")

# 3. Подключаемся к PostgreSQL
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

try:
    with engine.connect() as connection:

        print("\nПодключение успешно!")

        # Информация о базе
        result = connection.execute(text("""
            SELECT
                current_database(),
                current_schema(),
                current_user;
        """))

        database, schema, user = result.fetchone()

        print("Database:", database)
        print("Schema:", schema)
        print("User:", user)

        # 4. Получаем таблицы схемы public
        result = connection.execute(text("""
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_type = 'BASE TABLE'
            ORDER BY table_name;
        """))

        tables = [row[0] for row in result]

        print("\nТаблицы в Neon:")

        if not tables:
            print("Таблиц нет")

        for table in tables:
            print("-", table)

            # Считаем записи
            if table == "Users":
                count = connection.execute(
                    text('SELECT COUNT(*) FROM public."Users"')
                ).scalar()
            else:
                count = connection.execute(
                    text(f'SELECT COUNT(*) FROM public."{table}"')
                ).scalar()

            print("  Количество записей:", count)

except Exception as error:
    print("\nОшибка подключения или запроса:")
    print(type(error).__name__, error)

finally:
    engine.dispose()
