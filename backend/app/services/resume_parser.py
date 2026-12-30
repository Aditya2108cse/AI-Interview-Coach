import io
import zipfile
import fitz
from docx import Document
from fastapi import HTTPException

MAX_BYTES=5*1024*1024
MAX_TEXT=40000

def extract(data: bytes, filename: str):
    if not data or len(data)>MAX_BYTES:
        raise HTTPException(413,"Choose a non-empty file under 5 MB.")
    lower=filename.lower()
    try:
        if lower.endswith(".pdf") and data.startswith(b"%PDF-"):
            with fitz.open(stream=data,filetype="pdf") as document:
                if document.is_encrypted or len(document)>50:
                    raise ValueError("Unsupported PDF")
                text="\n".join(page.get_text() for page in document)
        elif lower.endswith(".docx") and data.startswith(b"PK"):
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                if len(z.infolist())>500 or sum(i.file_size for i in z.infolist())>30*1024*1024 or "word/document.xml" not in z.namelist():
                    raise ValueError("Invalid DOCX")
            doc=Document(io.BytesIO(data))
            text="\n".join([p.text for p in doc.paragraphs]+[c.text for table in doc.tables for row in table.rows for c in row.cells])
        else:
            raise HTTPException(415,"Upload a valid PDF or DOCX file.")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(422,"Unable to read this document. Try another file.")
    text=text.strip()
    if not text:
        raise HTTPException(422,"No extractable text. Scanned documents need OCR first.")
    return text[:MAX_TEXT]
