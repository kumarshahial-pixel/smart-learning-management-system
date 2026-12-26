import io
from pypdf import PdfReader


def extract_text_from_pdf_bytes(file_bytes: bytes) -> dict:
    reader = PdfReader(io.BytesIO(file_bytes))
    pages_text = []
    for page in reader.pages:
        extracted = page.extract_text() or ""
        if extracted.strip():
            pages_text.append(extracted.strip())

    full_text = "\n\n".join(pages_text)
    word_count = len(full_text.split()) if full_text else 0

    return {
        "text": full_text,
        "page_count": len(reader.pages),
        "word_count": word_count,
    }
