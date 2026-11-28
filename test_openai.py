from openai import OpenAI
from dotenv import load_dotenv
import os
from schemes.company import AICompanyAnalysis


load_dotenv()

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)

response = client.responses.parse(
    model="gpt-5.4-mini",
    input="Назови одну реальную компанию в Германии, которая использует сталь в производстве. Не придумывай данные.",
    text_format=AICompanyAnalysis
)

company = response.output_parsed

print(company)
print(type(company))

print(response.output_text)