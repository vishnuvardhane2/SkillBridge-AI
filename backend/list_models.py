from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

for model in client.models.list():
    name = model.name.lower()

    if any(word in name for word in ["lyria", "tts", "robotics", "research", "antigravity"]):
        continue

    print("Model:", model.name)
    print("Actions:", model.supported_actions)
    print("-" * 40)