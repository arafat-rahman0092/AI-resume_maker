import re
from typing import Dict, Any, List, Set, Optional

SKILLS_DATABASE = [
    # Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "golang", "rust",
    "php", "ruby", "swift", "kotlin", "sql", "html", "html5", "css", "css3", "bash", "shell",
    # Frontend
    "react", "react.js", "next.js", "vue", "vue.js", "angular", "tailwind css", "tailwind",
    "bootstrap", "redux", "zustand", "sass", "graphql", "webpack", "vite",
    # Backend
    "node.js", "nodejs", "express", "express.js", "fastapi", "django", "flask",
    "spring boot", "asp.net", "nest.js", "rest api", "restful api", "microservices",
    # Cloud, DevOps & Tools
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "ci/cd",
    "github actions", "gitlab", "jenkins", "terraform", "linux", "git", "nginx",
    # Databases
    "postgresql", "postgres", "mysql", "mongodb", "redis", "sqlite",
    "dynamodb", "elasticsearch", "supabase", "firebase", "prisma",
    # AI / ML / Data
    "machine learning", "deep learning", "nlp", "natural language processing",
    "computer vision", "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
    "data analysis", "llm", "langchain", "prompt engineering",
    # Methodologies & Soft Skills
    "agile", "scrum", "unit testing", "tdd", "system design",
    "problem solving", "leadership", "communication", "collaboration",
]

ACTION_VERBS = [
    "accelerated", "achieved", "analyzed", "architected", "automated",
    "built", "collaborated", "created", "delivered", "deployed", "designed",
    "developed", "devised", "drove", "engineered", "enhanced", "established",
    "executed", "expanded", "generated", "implemented", "improved", "increased",
    "initiated", "integrated", "launched", "led", "managed", "maximized",
    "mentored", "minimized", "modernized", "negotiated", "optimized",
    "orchestrated", "overhauled", "produced", "reduced", "refactored",
    "resolved", "revamped", "scaled", "simplified", "spearheaded", "streamlined",
    "strengthened", "supervised", "transformed", "upgraded",
]

def extract_skills_from_text(text: str) -> List[str]:
    """Extract detected tech and professional skills from text."""
    lower_text = " " + text.lower() + " "
    detected = []
    for skill in SKILLS_DATABASE:
        # Match as whole word / boundary
        escaped = re.escape(skill)
        pattern = rf"(?<![a-zA-Z0-9_+-]){escaped}(?![a-zA-Z0-9_+-])"
        if re.search(pattern, lower_text):
            # Clean skill label
            detected.append(skill.title() if len(skill) > 4 else skill.upper())
    # Remove duplicates preserving order
    seen = set()
    return [s for s in detected if not (s.lower() in seen or seen.add(s.lower()))]

def find_action_verbs(text: str) -> List[str]:
    """Find action verbs used in resume text."""
    lower_text = text.lower()
    found = []
    for verb in ACTION_VERBS:
        if re.search(rf"\b{verb}\b", lower_text):
            found.append(verb)
    return found

def count_quantifiable_metrics(text: str) -> int:
    """Find quantifiable achievement patterns (%, $, metrics, numbers with growth/reduction)."""
    patterns = [
        r"\b\d+%\b",                           # Percentages (e.g. 25%)
        r"\$\d+(?:,\d+)*(?:\.\d+)?(?:k|m|b)?\b", # Dollar amounts ($50k)
        r"\b\d+(?:k|m|b)\b",                    # 10k, 2M users
        r"\b(?:reduced|increased|boosted|grew|improved)\s+by\s+\d+",
        r"\b\d+x\b",                            # 3x speedup
    ]
    total = 0
    for pat in patterns:
        matches = re.findall(pat, text, re.IGNORECASE)
        total += len(matches)
    return total

def analyze_resume(parsed_data: Dict[str, Any], job_description: Optional[str] = None) -> Dict[str, Any]:
    """Perform full ATS analysis and scoring on parsed resume."""
    raw_text = parsed_data.get("raw_text", "")
    word_count = parsed_data.get("word_count", 0)
    contact = parsed_data.get("contact", {})
    sections = parsed_data.get("sections", {})

    # 1. Contact Info Scoring (Max 15)
    contact_score = 0
    if contact.get("email"):
        contact_score += 5
    if contact.get("phone"):
        contact_score += 5
    if contact.get("linkedin") or contact.get("github"):
        contact_score += 5

    # 2. Section Completeness (Max 25)
    section_score = 0
    if sections.get("experience"):
        section_score += 10
    if sections.get("education"):
        section_score += 5
    if sections.get("skills"):
        section_score += 5
    if sections.get("summary"):
        section_score += 3
    if sections.get("projects") or sections.get("certifications"):
        section_score += 2

    # 3. Action Verbs (Max 15)
    action_verbs_found = find_action_verbs(raw_text)
    action_score = min(15, len(action_verbs_found) * 2)

    # 4. Quantifiable Metrics (Max 15)
    metric_count = count_quantifiable_metrics(raw_text)
    metric_score = min(15, metric_count * 3)

    # 5. Skills Richness (Max 15)
    skills_detected = extract_skills_from_text(raw_text)
    skill_score = min(15, len(skills_detected) * 1.5)

    # 6. Length & Readability (Max 15)
    length_score = 15
    if word_count < 200:
        length_score = 5
    elif word_count < 350:
        length_score = 10
    elif word_count > 1500:
        length_score = 8
    elif word_count > 2000:
        length_score = 5

    total_score = round(contact_score + section_score + action_score + metric_score + skill_score + length_score)
    total_score = max(10, min(98, total_score)) # Clamp between 10 and 98 realistically

    # Generate Strengths
    strengths = []
    if section_score >= 20:
        strengths.append("Standard ATS section structure detected (Experience, Education, Skills).")
    if len(skills_detected) >= 8:
        strengths.append(f"Strong skill presence with {len(skills_detected)} industry-standard skills identified.")
    if len(action_verbs_found) >= 5:
        strengths.append("Effective use of impactful action verbs in role descriptions.")
    if metric_count >= 3:
        strengths.append(f"Good demonstration of measurable results ({metric_count} quantifiable metrics detected).")
    if contact.get("linkedin") or contact.get("github"):
        strengths.append("Professional profile links included (LinkedIn/GitHub).")

    # Generate Actionable Suggestions
    suggestions = []
    if not contact.get("linkedin") and not contact.get("github"):
        suggestions.append({
            "type": "contact",
            "priority": "High",
            "message": "Add a LinkedIn or GitHub link in your header so recruiters can verify your work.",
        })
    if not sections.get("summary"):
        suggestions.append({
            "type": "section",
            "priority": "Medium",
            "message": "Add a 2-3 sentence Professional Summary at the top to highlight your key value proposition.",
        })
    if not sections.get("skills"):
        suggestions.append({
            "type": "section",
            "priority": "High",
            "message": "Create a distinct 'Skills' section with keywords organized by category (Languages, Frameworks, Tools).",
        })
    if metric_count < 3:
        suggestions.append({
            "type": "content",
            "priority": "High",
            "message": "Quantify your achievements using numbers (e.g. 'Improved API response times by 35%').",
        })
    if len(action_verbs_found) < 5:
        suggestions.append({
            "type": "content",
            "priority": "Medium",
            "message": "Begin each experience bullet point with a powerful past-tense action verb (e.g., Architected, Deployed, Spearheaded).",
        })
    if word_count < 300:
        suggestions.append({
            "type": "length",
            "priority": "Medium",
            "message": "Your resume is relatively brief. Consider elaborating on your projects, tools used, and key accomplishments.",
        })
    elif word_count > 1500:
        suggestions.append({
            "type": "length",
            "priority": "Medium",
            "message": "Your resume may exceed standard 1-2 page length. Try condensing older roles or removing redundant text.",
        })

    # Optional Job Description Comparison
    job_comparison = None
    if job_description and job_description.strip():
        jd_skills = extract_skills_from_text(job_description)
        resume_skills_lower = {s.lower() for s in skills_detected}
        matched = [s for s in jd_skills if s.lower() in resume_skills_lower]
        missing = [s for s in jd_skills if s.lower() not in resume_skills_lower]
        match_percentage = round((len(matched) / max(1, len(jd_skills))) * 100) if jd_skills else 100
        
        job_comparison = {
            "match_percentage": match_percentage,
            "target_skills_count": len(jd_skills),
            "matched_skills": matched,
            "missing_skills": missing,
        }

        if missing:
            suggestions.insert(0, {
                "type": "job_match",
                "priority": "High",
                "message": f"Target job requires skills not detected on your resume: {', '.join(missing[:5])}.",
            })

    return {
        "overall_score": total_score,
        "score_breakdown": {
            "contact_completeness": {"score": contact_score, "max": 15},
            "sections_detected": {"score": section_score, "max": 25},
            "action_verbs": {"score": action_score, "max": 15, "count": len(action_verbs_found)},
            "quantifiable_results": {"score": metric_score, "max": 15, "count": metric_count},
            "skills_diversity": {"score": skill_score, "max": 15, "count": len(skills_detected)},
            "length_and_format": {"score": length_score, "max": 15, "word_count": word_count},
        },
        "detected_skills": skills_detected,
        "action_verbs": action_verbs_found[:10],
        "strengths": strengths,
        "suggestions": suggestions,
        "job_comparison": job_comparison,
    }
