import os
from dotenv import load_dotenv

load_dotenv()

MY_ALGORITHM = os.getenv("MY_ALGORITHM", "HS256")
MY_CODE = os.getenv("MY_CODE")

ACCESS_MINUTES = int(os.getenv("ACCESS_MINUTES", "15"))
REFRESH_TOKEN_DAYS = int(os.getenv("REFRESH_TOKEN_DAYS", "7"))

CLAY_API_KEY = os.getenv("CLAY_API_KEY")
