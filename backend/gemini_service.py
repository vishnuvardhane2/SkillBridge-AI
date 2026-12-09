
import os
import time

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found in .env")

client = genai.Client(
    api_key=api_key,
    http_options=types.HttpOptions(timeout=30000)
)


def generate_ai_response(prompt: str):

    max_attempts = 3

    for attempt in range(max_attempts):

        try:
            print("Connecting to Gemini...")

            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt
            )

            if not response.text:
                raise ValueError("Gemini returned an empty response")

            return response.text

        except Exception as e:

            error_message = str(e)

            print("Gemini API Error:", error_message)

            # Retry only temporary server or rate-limit errors
            temporary_errors = [
                "503",
                "429",
                "500",
                "502",
                "504"
            ]

            is_temporary = any(
                code in error_message
                for code in temporary_errors
            )

            if is_temporary and attempt < max_attempts - 1:

                wait_time = 2 ** (attempt + 1)

                print(
                    f"Temporary Gemini error. "
                    f"Retrying in {wait_time} seconds..."
                )

                time.sleep(wait_time)

            else:
                raise

    raise RuntimeError("Gemini request failed after retries")
