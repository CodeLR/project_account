import os
from dotenv import load_dotenv

load_dotenv()

email = os.getenv("EMAIL_ADDRESS")
password = os.getenv("EMAIL_APP_PASSWORD")

if email and password:
    print("Gmail настройки загружены успешно!")
else:
    print("Ошибка: проверь настройки в .env")