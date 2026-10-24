import os
import re
import json
from typing import Optional, List, Dict, Any
import httpx

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

ACTION_VERB_REPLACEMENTS = {
    r"\bworked on\b": "Engineered",
    r"\bhelped with\b": "Facilitated",
    r"\bwas responsible for\b": "Spearheaded",
    r"\bresponsible for\b": "Led",
    r"\bhandled\b": "Orchestrated",
    r"\bdid\b": "Executed",
    r"\bhelped create\b": "Co-authored and launched",
    r"\bmade\b": "Designed and deployed",
    r"\btalked to\b": "Collaborated with",
    r"\bchanged\b": "Modernized",
    r"\bfixed bugs\b": "Resolved critical production defects",
    r"\bwrote code for\b": "Developed robust features for",
}

async def call_gemini(prompt: str) -> Optional[str]:
    """Call Google Gemini 1.5 Flash API via REST if API key is present."""
    if not GEMINI_API_KEY:
        return None
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
    payload = {
        "contents": [
            {
                "parts": [{"text": prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": 500,
        }
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                candidates = data.get("candidates", [])
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    if parts:
                        return parts[0].get("text", "").strip()
    except Exception as e:
        print(f"Gemini API request failed: {e}")
    return None

async def call_openai(prompt: str, system_prompt: str = "You are an expert executive resume writer.") -> Optional[str]:
    """Call OpenAI API if API key is present."""
    if not OPENAI_API_KEY:
        return None
    url = "https://api.openai.com/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": "gpt-4o-mini",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.3,
        "max_tokens": 400,
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                return data["choices"][0]["message"]["content"].strip()
    except Exception as e:
        print(f"OpenAI API request failed: {e}")
    return None

def heuristic_polish_bullet(bullet: str) -> str:
    """Smart rule-based NLP polisher when external LLM is offline or unconfigured."""
    text = bullet.strip()
    # Strip leading bullet symbol
    text = re.sub(r"^[\s•\-*]+\s*", "", text)

    # Replace weak verbs
    for pattern, replacement in ACTION_VERB_REPLACEMENTS.items():
        if re.search(pattern, text, re.IGNORECASE):
            text = re.sub(pattern, replacement, text, flags=re.IGNORECASE)
            break
    else:
        # If text begins with lowercase or non-verb, ensure capitalized action tone
        words = text.split()
        if words:
            words[0] = words[0].capitalize()
            text = " ".join(words)

    # Ensure ending period
    if not text.endswith("."):
        text += "."

    return "• " + text

def heuristic_generate_summary(role: str, skills: List[str], experience_years: Optional[str] = None) -> str:
    """Generate high-impact ATS professional summary based on profile attributes."""
    exp_text = f"with {experience_years} of professional experience" if experience_years else "with a strong track record of success"
    skill_text = ", ".join(skills[:4]) if skills else "modern industry technologies"
    return (
        f"Dynamic and results-driven {role or 'Professional'} {exp_text} specializing in {skill_text}. "
        f"Proven ability to streamline operations, design scalable architectures, and deliver high-impact solutions in fast-paced environments. "
        f"Recognized for technical excellence, cross-functional collaboration, and consistently driving measurable business value."
    )

async def polish_experience_bullet(bullet: str, target_role: Optional[str] = None) -> Dict[str, Any]:
    """Polish a single or multi-line experience bullet point into an ATS achievement statement."""
    prompt = f"""
You are a senior executive resume editor and ATS optimization specialist.
Improve the following resume bullet point to make it compelling, quantifiable, and professionally phrased with strong past-tense action verbs.
Role context: {target_role or 'General Professional'}
Original bullet: "{bullet}"

Rules:
1. Return ONLY the improved bullet point starting with '• '. Do not add pleasantries, explanations, or quotes.
2. Emphasize impact, clarity, and results.
3. Keep technical accuracy and avoid inventing companies or impossible metrics.
"""
    # 1. Try Gemini
    llm_result = await call_gemini(prompt)
    if not llm_result:
        # 2. Try OpenAI
        llm_result = await call_openai(prompt)

    if llm_result:
        # Clean quotes
        cleaned = llm_result.strip().strip('"\'')
        if not cleaned.startswith("•"):
            cleaned = "• " + cleaned
        return {
            "original": bullet,
            "polished": cleaned,
            "mode": "llm",
        }

    # 3. Fallback to NLP heuristic
    return {
        "original": bullet,
        "polished": heuristic_polish_bullet(bullet),
        "mode": "heuristic",
    }

async def generate_tailored_summary(role: str, skills: List[str], experience_years: Optional[str] = None) -> Dict[str, Any]:
    """Generate a tailored 2-3 sentence elevator pitch summary."""
    prompt = f"""
Write a high-converting 2-3 sentence ATS resume professional summary for:
Target Title: {role}
Key Skills: {', '.join(skills)}
Experience: {experience_years or 'Demonstrated professional track record'}

Rules:
1. Provide ONLY the 2-3 sentence summary. No introductory text or quotes.
2. Emphasize core competencies, leadership, and quantifiable impact.
"""
    llm_result = await call_gemini(prompt)
    if not llm_result:
        llm_result = await call_openai(prompt)

    if llm_result:
        return {
            "summary": llm_result.strip().strip('"\''),
            "mode": "llm",
        }

    return {
        "summary": heuristic_generate_summary(role, skills, experience_years),
        "mode": "heuristic",
    }

async def polish_project_description(title: str, tech: str, description: str) -> Dict[str, Any]:
    """Polish a project description for technical depth and clarity."""
    prompt = f"""
You are a technical recruiter. Improve this project description for a tech resume:
Project Title: {title}
Tech Stack: {tech}
Current Description: {description}

Rules:
1. Return a concise 2-sentence description emphasizing architecture, performance, or problem solved.
2. No conversational text or markdown, just the improved description.
"""
    llm_result = await call_gemini(prompt)
    if not llm_result:
        llm_result = await call_openai(prompt)

    if llm_result:
        return {
            "polished": llm_result.strip().strip('"\''),
            "mode": "llm",
        }

    # Fallback heuristic
    clean_desc = description.strip()
    if clean_desc and not clean_desc.endswith("."):
        clean_desc += "."
    return {
        "polished": f"Designed and deployed {title} utilizing {tech}. {clean_desc}",
        "mode": "heuristic",
    }
