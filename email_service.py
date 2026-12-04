import os
import json
import urllib.request
import urllib.error
from dotenv import load_dotenv

load_dotenv()

RESEND_API_KEY = os.getenv("RESEND_API_KEY")


def send_email(to_email: str, subject: str, body: str):

    if not RESEND_API_KEY:
        raise ValueError("RESEND_API_KEY не найден")

    url = "https://api.resend.com/emails"

    data = {
        "from": "MarketPilot <no-reply@send.marketpilot.space>",
        "to": [to_email],
        "subject": subject,
        "html": body
    }

    headers = {
        "Authorization": f"Bearer {RESEND_API_KEY}",
        "Content-Type": "application/json",
        "Accept"    : "application/json",
        "User-Agent": "MarketPilot/1.0"
    }

    request = urllib.request.Request(
        url,
        data=json.dumps(data).encode("utf-8"),
        headers=headers,
        method="POST"
    )

    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            result = json.loads(response.read().decode("utf-8"))
            print("Письмо успешно отправлено!", result)

    except urllib.error.HTTPError as error:
        error_body = error.read().decode("utf-8")
        print("Ошибка Resend:", error.code, error_body)
        raise
