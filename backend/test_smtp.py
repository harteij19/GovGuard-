import os
import smtplib
from dotenv import load_dotenv

load_dotenv()

user = os.getenv("SMTP_USER")
password = os.getenv("SMTP_PASSWORD")

print(f"User: {user}")
print(f"Password: {password}")

try:
    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(user, password)
        print("Login successful!")
except Exception as e:
    print(f"Failed: {e}")
