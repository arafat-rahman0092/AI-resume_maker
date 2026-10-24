import io
import re
from typing import Dict, Any, List

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract clean text from PDF bytes using pdfplumber with PyPDF2 fallback."""
    text_content = []
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text_content.append(extracted)
    except Exception:
        # Fallback to PyPDF2
        try:
            import PyPDF2
            reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text_content.append(extracted)
        except Exception as e:
            raise ValueError(f"Could not read PDF: {str(e)}")

    full_text = "\n".join(text_content).strip()
    if not full_text:
        raise ValueError("Could not extract any readable text from this PDF file.")
    return full_text

def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract clean text from DOCX bytes using python-docx."""
    try:
        import docx
        doc = docx.Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        # Also grab text inside tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    text = cell.text.strip()
                    if text and text not in paragraphs:
                        paragraphs.append(text)
        full_text = "\n".join(paragraphs).strip()
        if not full_text:
            raise ValueError("DOCX document appears empty.")
        return full_text
    except Exception as e:
        raise ValueError(f"Could not read DOCX: {str(e)}")

def extract_contact_info(text: str) -> Dict[str, Any]:
    """Extract candidate email, phone numbers, and profile links."""
    # Email regex
    email_match = re.search(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+", text)
    email = email_match.group(0) if email_match else None

    # Phone regex (standard international and domestic patterns)
    phone_match = re.search(r"(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}", text)
    phone = None
    if phone_match:
        matched_str = phone_match.group(0).strip()
        digits = re.sub(r"\D", "", matched_str)
        if len(digits) >= 7:
            phone = matched_str

    # Links
    linkedin_match = re.search(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[a-zA-Z0-9-_]+", text, re.IGNORECASE)
    github_match = re.search(r"(?:https?://)?(?:www\.)?github\.com/[a-zA-Z0-9-_]+", text, re.IGNORECASE)

    return {
        "email": email,
        "phone": phone,
        "linkedin": linkedin_match.group(0) if linkedin_match else None,
        "github": github_match.group(0) if github_match else None,
    }

def detect_sections(text: str) -> Dict[str, bool]:
    """Check for standard ATS resume sections."""
    lines = text.lower().split("\n")
    section_patterns = {
        "summary": [r"\bsummary\b", r"\bobjective\b", r"\bprofile\b", r"\babout me\b"],
        "experience": [r"\bexperience\b", r"\bemployment\b", r"\bwork history\b", r"\bcareer\b"],
        "education": [r"\beducation\b", r"\bacademics\b", r"\bdegrees\b", r"\bqualifications\b"],
        "skills": [r"\bskills\b", r"\btechnologies\b", r"\bcompetencies\b", r"\btech stack\b"],
        "projects": [r"\bprojects\b", r"\bportfolio\b", r"\bkey projects\b"],
        "certifications": [r"\bcertifications\b", r"\bcertificates\b", r"\blicenses\b", r"\bcourses\b"],
    }

    detected = {}
    for section, patterns in section_patterns.items():
        found = False
        for line in lines:
            trimmed = line.strip()
            # Headers are typically short lines
            if len(trimmed) < 40:
                for pat in patterns:
                    if re.search(pat, trimmed):
                        found = True
                        break
            if found:
                break
        detected[section] = found

    return detected

def parse_resume_document(filename: str, file_bytes: bytes) -> Dict[str, Any]:
    """Parse resume document and extract structure and metadata."""
    name_lower = filename.lower()
    if name_lower.endswith(".pdf"):
        raw_text = extract_text_from_pdf(file_bytes)
    elif name_lower.endswith(".docx") or name_lower.endswith(".doc"):
        raw_text = extract_text_from_docx(file_bytes)
    else:
        raise ValueError("Unsupported file format. Please upload a PDF or DOCX file.")

    words = raw_text.split()
    word_count = len(words)
    estimated_pages = max(1, round(word_count / 450))

    contact = extract_contact_info(raw_text)
    sections = detect_sections(raw_text)

    return {
        "filename": filename,
        "raw_text": raw_text,
        "word_count": word_count,
        "estimated_pages": estimated_pages,
        "contact": contact,
        "sections": sections,
    }
