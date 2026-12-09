
from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

print("Testing Gemini text generation...")

try:
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents="Explain artificial intelligence in two simple sentences."
    )

    print("\nSUCCESS!")
    print(response.text)

except Exception as e:
    print("\nFAILED!")
    print(type(e).__name__)
    print(str(e))
