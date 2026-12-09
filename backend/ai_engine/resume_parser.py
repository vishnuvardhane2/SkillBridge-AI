
from pypdf import PdfReader
from io import BytesIO


def extract_resume_text(pdf_file):

    # Read the uploaded PDF file
    reader = PdfReader(BytesIO(pdf_file))

    # Store extracted text
    resume_text = ""

    # Read each page
    for page in reader.pages:
        text = page.extract_text()

        if text:
            resume_text += text + "\n"

    return resume_text
