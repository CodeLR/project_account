
from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import os

load_dotenv()

NEON_URL = os.getenv("DATABASE_URL")

# Укажи данные подключения к локальной базе
LOCAL_URL = "postgresql://postgres:qwerty@localhost:5432/mydatabase"

local_engine = create_engine(LOCAL_URL)
neon_engine = create_engine(NEON_URL)

try:
    with local_engine.connect() as local, neon_engine.begin() as neon:

        users = local.execute(text("""
            SELECT id, password_hash, name, role, email, created_at
            FROM public."Users"
            ORDER BY id
        """)).mappings().all()

        print("Найдено пользователей локально:", len(users))

        for user in users:
            neon.execute(text("""
                INSERT INTO public."Users"
                (id, password_hash, name, role, email, created_at)
                VALUES
                (:id, :password_hash, :name, :role, :email, :created_at)
                ON CONFLICT (id) DO NOTHING
            """), dict(user))

        print("Перенос пользователей завершён!")

        count = neon.execute(
            text('SELECT COUNT(*) FROM public."Users"')
        ).scalar()

        print("Пользователей в Neon:", count)

except Exception as error:
    print("Ошибка:", error)

finally:
    local_engine.dispose()
    neon_engine.dispose()
