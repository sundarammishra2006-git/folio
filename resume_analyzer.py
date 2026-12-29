import re
from io import BytesIO

from pypdf import PdfReader


SECTION_ALIASES = {
    "Summary": ("summary", "professional summary", "profile", "objective"),
    "Experience": ("experience", "work experience", "employment history", "professional experience"),
    "Education": ("education", "academic background"),
    "Skills": ("skills", "technical skills", "core competencies"),
    "Projects": ("projects", "personal projects", "key projects"),
    "Certifications": ("certifications", "licenses", "licenses and certifications"),
}

SKILL_TERMS = (
    "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "SQL", "Go", "Rust",
    "React", "Angular", "Vue", "Node.js", "Django", "Flask", "FastAPI", "HTML", "CSS",
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Linux", "Git",
    "CI/CD", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Machine Learning",
    "Deep Learning", "Data Analysis", "Pandas", "NumPy", "TensorFlow", "PyTorch",
    "Natural Language Processing", "REST API", "GraphQL", "Agile", "Scrum",
    "Project Management", "Product Management", "Communication", "Leadership",
    "Excel", "Power BI", "Tableau", "Figma", "Salesforce", "Cybersecurity",
)

VAGUE_PHRASES = (
    "responsible for", "helped with", "worked on", "assisted with",
    "involved in", "duties included", "various tasks",
)

SCORING_RULES = (
    "Section coverage: 8 points each for Summary, Experience, Education, Skills, and "
    "contact details (40 points maximum).",
    "Bullet specificity: up to 30 points, proportional to experience bullets containing "
    "a number or measurable outcome; no bullets earns 0.",
    "Role alignment: up to 30 points, proportional to detected resume skills also found "
    "in the target-role description. This part is omitted when no target is provided.",
    "Overall score is the earned points divided by the maximum points for the checks "
    "available (70 without a target role, 100 with one).",
)


def extract_pdf_text(pdf_bytes):
    reader = PdfReader(BytesIO(pdf_bytes))
    if reader.is_encrypted:
        raise ValueError("This PDF is password-protected. Upload an unlocked PDF.")
    text = "\n".join(page.extract_text() or "" for page in reader.pages).strip()
    if not text:
        raise ValueError("No selectable text was found. This MVP does not OCR scanned PDFs.")
    return text


def _heading_for(line):
    normalized = re.sub(r"[^a-z ]", "", line.lower()).strip()
    normalized = re.sub(r"\s+", " ", normalized)
    for section, aliases in SECTION_ALIASES.items():
        if normalized in aliases:
            return section
    return None


def extract_sections(text):
    sections = {}
    current = None
    for line in text.splitlines():
        heading = _heading_for(line)
        if heading:
            current = heading
            sections.setdefault(current, [])
        elif current and line.strip():
            sections[current].append(line.strip())
    return {name: "\n".join(lines).strip() for name, lines in sections.items()}


def detect_skills(text):
    found = []
    for skill in SKILL_TERMS:
        if re.search(r"(?<!\w)" + re.escape(skill) + r"(?!\w)", text, re.IGNORECASE):
            found.append(skill)
    return found


def extract_experience_bullets(text, sections):
    experience = sections.get("Experience", "")
    source = experience or text
    lines = source.splitlines()
    bullets = []
    for line in lines:
        value = re.sub(r"^\s*(?:[•·▪*-]|\d+[.)])\s*", "", line).strip()
        if value and (value != line.strip() or len(value.split()) >= 5):
            bullets.append(value)
    return bullets


def analyze_resume(text, target_role=""):
    sections = extract_sections(text)
    skills = detect_skills(text)
    bullets = extract_experience_bullets(text, sections)
    contact_present = bool(
        re.search(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text)
        or re.search(r"(?:\+?\d[\d(). -]{7,}\d)", text)
        or re.search(r"linkedin\.com/in/", text, re.IGNORECASE)
    )
    vague_bullets = [
        bullet for bullet in bullets
        if any(phrase in bullet.lower() for phrase in VAGUE_PHRASES)
    ]
    quantified_bullets = [
        bullet for bullet in bullets
        if re.search(r"\d|%|\$|€|£", bullet)
    ]
    role_skills = detect_skills(target_role)
    matched_skills = [skill for skill in skills if skill in role_skills]

    section_points = 8 * sum(
        name in sections for name in ("Summary", "Experience", "Education", "Skills")
    ) + (8 if contact_present else 0)
    specificity_points = round(
        30 * len(quantified_bullets) / len(bullets)
    ) if bullets else 0
    alignment_points = (
        round(30 * len(matched_skills) / len(role_skills))
        if role_skills else None
    )
    points = section_points + specificity_points
    maximum = 70
    if target_role.strip():
        maximum += 30
        points += alignment_points or 0
    score = round(points * 100 / maximum)

    return {
        "sections": sections,
        "skills": skills,
        "bullets": bullets,
        "vague_bullets": vague_bullets,
        "quantified_bullets": quantified_bullets,
        "contact_present": contact_present,
        "role_skills": role_skills,
        "matched_skills": matched_skills,
        "section_points": section_points,
        "specificity_points": specificity_points,
        "alignment_points": alignment_points,
        "score": score,
        "score_maximum": maximum,
    }
