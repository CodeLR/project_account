from email_service import send_email
from email_templates import welcome_email

html = welcome_email(
    name="Иван",
    email="ivan@gmail.com",
    company_name="Steel Company"
)

send_email(
    to_email="codelr2017@gmail.com",
    subject="Добро пожаловать в Steel Lead Generator!",
    body=html
)