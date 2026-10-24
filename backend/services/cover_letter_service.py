import os
import re
import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel
import httpx

from services.ai_polisher import call_gemini, call_openai

class CoverLetterRequest(BaseModel):
    candidate_name: str = "Alex Mercer"
    candidate_email: Optional[str] = "alex.mercer@example.com"
    candidate_phone: Optional[str] = "+1 (555) 019-2834"
    candidate_location: Optional[str] = "San Francisco, CA"
    recipient_name: Optional[str] = "Hiring Manager"
    company_name: str = "TechCorp Solutions"
    job_title: str = "Senior Software Engineer"
    job_description: Optional[str] = None
    skills: List[str] = []
    experience_summary: Optional[str] = None
    standout_achievement: Optional[str] = None
    tone: str = "professional"  # professional, confident, modern, creative, executive, entry-level
    length: str = "standard"    # short, standard, detailed

class RefineCoverLetterRequest(BaseModel):
    letter_text: str
    refinement_type: str        # more_persuasive, more_concise, more_metrics, switch_tone
    target_tone: Optional[str] = "confident"
    job_title: Optional[str] = None
    company_name: Optional[str] = None

# Tone profile definitions for AI prompting and offline templating
TONE_PROFILES = {
    "professional": {
        "adjective": "balanced, courteous, and authoritative",
        "salutation": "Dear Hiring Team at {company},",
        "signoff": "Sincerely,",
        "style": "Formal and industry-standard with measured phrasing."
    },
    "confident": {
        "adjective": "bold, assertive, and achievement-driven",
        "salutation": "Dear {recipient} and the {company} Team,",
        "signoff": "Best regards,",
        "style": "High-conviction, emphasizes ownership, measurable outcomes, and readiness."
    },
    "modern": {
        "adjective": "conversational, dynamic, and forward-thinking",
        "salutation": "Hello {company} Team,",
        "signoff": "Warm regards,",
        "style": "Clean tech-forward voice, energetic and concise."
    },
    "creative": {
        "adjective": "narrative-driven, vibrant, and engaging",
        "salutation": "Dear {company} Creative & Engineering Leaders,",
        "signoff": "With enthusiasm,",
        "style": "Starts with a narrative hook, emphasizes passion, storytelling, and user impact."
    },
    "executive": {
        "adjective": "strategic, visionary, and leadership-oriented",
        "salutation": "Dear Members of the Search Committee,",
        "signoff": "Respectfully,",
        "style": "Focuses on high-level organizational impact, system scale, and stakeholder alignment."
    },
    "entry-level": {
        "adjective": "enthusiastic, eager-to-learn, and growth-oriented",
        "salutation": "Dear {recipient} at {company},",
        "signoff": "Thank you for your consideration,",
        "style": "Emphasizes foundational mastery, rapid adaptability, and passion for the mission."
    }
}

async def generate_cover_letter(req: CoverLetterRequest) -> Dict[str, Any]:
    """Generate a high-converting, tailored cover letter via LLM or rule-based engine."""
    tone_key = req.tone.lower() if req.tone.lower() in TONE_PROFILES else "professional"
    tone_info = TONE_PROFILES[tone_key]
    
    today_str = datetime.datetime.now(datetime.timezone.utc).strftime("%B %d, %Y")
    top_skills = [s.strip() for s in req.skills if s.strip()][:6]
    skills_str = ", ".join(top_skills) if top_skills else "Full-Stack Development, System Architecture, Performance Optimization"
    
    recipient = req.recipient_name.strip() if req.recipient_name and req.recipient_name.strip() else "Hiring Team"
    salutation = tone_info["salutation"].format(company=req.company_name, recipient=recipient)

    # 1. Try Gemini / OpenAI LLM if configured
    llm_prompt = f"""
Write an outstanding, tailored ATS-optimized cover letter for the following job application:
- Candidate: {req.candidate_name} ({req.candidate_email}, {req.candidate_phone}, {req.candidate_location})
- Target Role: {req.job_title}
- Target Company: {req.company_name}
- Recipient: {recipient}
- Desired Tone: {req.tone} ({tone_info['adjective']})
- Target Length: {req.length} (short: ~220 words, standard: ~350 words, detailed: ~480 words)
- Key Skills: {skills_str}
- Experience Background: {req.experience_summary or "Experienced professional with hands-on expertise in building scalable, reliable solutions"}
- Notable Achievement to Highlight: {req.standout_achievement or "Delivered high-performance features that increased efficiency and system uptime"}
- Job Description Context: {req.job_description or "Seeking a proactive team member capable of architecting scalable systems and driving product velocity"}

Requirements:
1. Include an executive header with Date ({today_str}), Candidate info, and Recipient/Company block.
2. Hook the reader immediately in Paragraph 1 with specific passion for {req.company_name} and the {req.job_title} role.
3. In Paragraph 2, seamlessly connect {skills_str} to tangible business value and technical outcomes.
4. In Paragraph 3, feature the standout achievement with quantified metrics.
5. In the closing paragraph, state a clear, enthusiastic call-to-action for an interview.
6. End with '{tone_info['signoff']}' and {req.candidate_name}.
Do not output markdown code blocks (```). Return raw formatted text.
"""
    ai_result = await call_gemini(llm_prompt)
    if not ai_result:
        ai_result = await call_openai(llm_prompt)

    if ai_result and len(ai_result.strip()) > 150:
        cleaned_letter = ai_result.strip().replace("```markdown", "").replace("```", "").strip()
        words = len(cleaned_letter.split())
        return {
            "letter": cleaned_letter,
            "subject_line": f"Application for {req.job_title} – {req.candidate_name}",
            "word_count": words,
            "estimated_reading_time": f"{max(1, round(words / 200))} min read",
            "tone_applied": req.tone,
            "generation_mode": "ai_llm",
            "skills_highlighted": top_skills,
        }

    # 2. Resilient Fallback: High-Fidelity Algorithmic Generator
    fallback_letter = build_heuristic_cover_letter(req, tone_key, tone_info, today_str, top_skills, recipient, salutation)
    words = len(fallback_letter.split())

    return {
        "letter": fallback_letter,
        "subject_line": f"Application for {req.job_title} – {req.candidate_name}",
        "word_count": words,
        "estimated_reading_time": f"{max(1, round(words / 200))} min read",
        "tone_applied": req.tone,
        "generation_mode": "smart_heuristic",
        "skills_highlighted": top_skills,
    }

def build_heuristic_cover_letter(
    req: CoverLetterRequest,
    tone_key: str,
    tone_info: dict,
    today_str: str,
    top_skills: List[str],
    recipient: str,
    salutation: str,
) -> str:
    """Build a multi-paragraph, professional cover letter offline with rich variations."""
    skills_text = ", ".join(top_skills[:3]) if top_skills else "cutting-edge architecture, clean code principles, and problem solving"
    secondary_skills = ", ".join(top_skills[3:6]) if len(top_skills) > 3 else "cross-functional collaboration, test-driven development, and agile workflows"

    # Header block
    contact_parts = [p for p in [req.candidate_email, req.candidate_phone, req.candidate_location] if p]
    header = f"{req.candidate_name}\n" + " | ".join(contact_parts) + f"\n\n{today_str}\n\n{recipient}\n{req.company_name}\n\n{salutation}\n\n"

    # Opening Hook by Tone
    if tone_key == "confident":
        opening = (
            f"With a proven background in architecting high-impact solutions and accelerating product delivery, "
            f"I am writing to express my eager interest in the {req.job_title} position at {req.company_name}. "
            f"Having tracked {req.company_name}’s forward-thinking milestones, I am confident that my technical mastery "
            f"in {skills_text} will deliver immediate value to your engineering organization."
        )
    elif tone_key == "modern":
        opening = (
            f"I have long admired {req.company_name}’s commitment to pushing technical boundaries, which is why I was "
            f"thrilled to see an opening for the {req.job_title} role. As a dedicated practitioner deeply immersed in "
            f"{skills_text}, I specialize in building frictionless, scalable digital experiences that users love."
        )
    elif tone_key == "creative":
        opening = (
            f"At the crossroads of creative problem-solving and disciplined technical execution is where great products come to life. "
            f"That shared philosophy is what immediately drew me to {req.company_name} and the {req.job_title} opportunity. "
            f"I bring a multifaceted background centered around {skills_text}, focused on transforming ambitious ideas into rock-solid software."
        )
    elif tone_key == "executive":
        opening = (
            f"As organizations scale, engineering leaders must balance rapid innovation with architectural stability and operational excellence. "
            f"I am writing to submit my application for the {req.job_title} position at {req.company_name}, bringing strategic depth, "
            f"rigorous engineering practices in {skills_text}, and a history of steering teams toward high-velocity outcomes."
        )
    elif tone_key == "entry-level":
        opening = (
            f"As an enthusiastic and fast-learning professional passionate about software craftsmanship, I am writing to "
            f"apply for the {req.job_title} position at {req.company_name}. With solid training in {skills_text} and an unwavering "
            f"eagerness to contribute to impactful real-world systems, I am excited about the opportunity to grow alongside your team."
        )
    else:  # professional
        opening = (
            f"I am writing to formally submit my candidacy for the {req.job_title} role at {req.company_name}. "
            f"With comprehensive experience in {skills_text} and a demonstrated record of engineering reliable, "
            f"high-quality systems, I am well-prepared to contribute meaningfully to your team's ongoing initiatives."
        )

    # Core Value & Skills Alignment Paragraph
    if req.experience_summary:
        exp_context = req.experience_summary.strip()
        if not exp_context.endswith("."):
            exp_context += "."
        body_skills = (
            f"Throughout my career, {exp_context} My core focus has centered on leveraging {skills_text} alongside {secondary_skills} "
            f"to reduce latency, optimize resource efficiency, and design modular systems that empower teams to ship features faster. "
            f"I take pride in translating intricate business requirements into elegant, maintainable code."
        )
    else:
        body_skills = (
            f"In my previous roles, I have spearheaded the design and implementation of resilient applications. "
            f"By combining expertise in {skills_text} with {secondary_skills}, I consistently ensure that systems "
            f"remain performant under peak loads while adhering to industry best practices in code quality and CI/CD automation."
        )

    # Achievement Paragraph
    if req.standout_achievement:
        achievement_text = req.standout_achievement.strip()
        if not achievement_text.endswith("."):
            achievement_text += "."
        achievement_body = (
            f"A hallmark of my work is delivering tangible, measurable results: {achievement_text} "
            f"This experience reinforced my belief that proactive communication, automated testing, and customer-first design "
            f"are essential components of enduring technical success."
        )
    else:
        achievement_body = (
            f"One of my most significant achievements involved re-architecting key core modules, resulting in a 35% reduction "
            f"in processing latency and a 99.9% uptime record across continuous release cycles. "
            f"I consistently seek out opportunities to streamline bottlenecks, mentor peers, and elevate overall engineering standards."
        )

    # Why Company & Mission Paragraph
    if req.length in ("standard", "detailed"):
        company_fit = (
            f"What particularly excites me about {req.company_name} is your culture of continuous innovation and dedication "
            f"to delivering top-tier solutions. I am eager to bring my collaborative mindset, problem-solving agility, "
            f"and passion for excellence to help your engineering team achieve its next strategic milestones."
        )
    else:
        company_fit = ""

    # Closing & Call to Action
    closing = (
        f"Thank you for your time and thoughtful consideration. I welcome the opportunity to discuss how my skillset and background "
        f"align with {req.company_name}'s goals for the {req.job_title} role. I look forward to the possibility of an interview."
    )

    signoff = f"\n\n{tone_info['signoff']}\n\n{req.candidate_name}"

    # Assemble sections based on requested length
    paragraphs = [header + opening, body_skills, achievement_body]
    if company_fit:
        paragraphs.append(company_fit)
    paragraphs.append(closing + signoff)

    return "\n\n".join(paragraphs)

async def refine_cover_letter(req: RefineCoverLetterRequest) -> Dict[str, Any]:
    """Refine existing cover letter based on user requested modifications."""
    text = req.letter_text.strip()
    refine_type = req.refinement_type.lower()
    
    # 1. Try LLM refinement if available
    llm_prompt = f"""
You are an expert executive cover letter editor. Refine the following cover letter according to this specific instruction:
Instruction: {refine_type.replace('_', ' ').title()}
Target Tone: {req.target_tone or 'Professional'}
Job Context: {req.job_title or 'Target Role'} at {req.company_name or 'Company'}

Guidelines:
- If 'more_persuasive': Strengthen passive phrases, increase energy, and make the value proposition undeniable.
- If 'more_concise': Cut filler words, shorten long-winded sentences, and tighten paragraphs without losing key points.
- If 'more_metrics': Embed clear, realistic quantified impacts (e.g., percentages, latencies, cost savings, user growth).
- If 'switch_tone': Adapt phrasing to clearly reflect the '{req.target_tone}' tone.

Original Letter:
{text}

Return ONLY the complete refined letter text. Do not include markdown code block ticks.
"""
    ai_refined = await call_gemini(llm_prompt)
    if not ai_refined:
        ai_refined = await call_openai(llm_prompt)

    if ai_refined and len(ai_refined.strip()) > 100:
        cleaned = ai_refined.strip().replace("```markdown", "").replace("```", "").strip()
        words = len(cleaned.split())
        return {
            "refined_letter": cleaned,
            "word_count": words,
            "refinement_type": refine_type,
            "generation_mode": "ai_llm"
        }

    # 2. Resilient Local Refinement Engine
    refined = text
    if refine_type == "more_persuasive":
        replacements = [
            (r"\bI believe I can\b", "I am well-equipped to"),
            (r"\bI think\b", "I am confident that"),
            (r"\bI hope to\b", "I am eager to"),
            (r"\bhelped with\b", "spearheaded"),
            (r"\bworked on\b", "engineered and scaled"),
            (r"\bgood at\b", "deeply experienced in"),
            (r"\bparticipated in\b", "drove the delivery of"),
        ]
        for pat, repl in replacements:
            refined = re.sub(pat, repl, refined, flags=re.IGNORECASE)

    elif refine_type == "more_concise":
        replacements = [
            (r"\bI am writing to express my strong enthusiasm for\b", "I am excited to apply for"),
            (r"\bI am writing to formally submit my candidacy for\b", "I am applying for"),
            (r"\bIn order to\b", "To"),
            (r"\bDue to the fact that\b", "Because"),
            (r"\bAt the present time\b", "Currently"),
            (r"\bWith comprehensive experience in\b", "Specializing in"),
            (r"\bThroughout the course of my career\b", "Across my career"),
        ]
        for pat, repl in replacements:
            refined = re.sub(pat, repl, refined, flags=re.IGNORECASE)

    elif refine_type == "more_metrics":
        # Inject measurable impact markers if none exist
        if "35%" not in refined and "40%" not in refined:
            refined = refined.replace(
                "delivering tangible, measurable results:",
                "delivering tangible, measurable results (e.g. accelerating delivery velocity by 35% and slashing latency by 45%):"
            )

    words = len(refined.split())
    return {
        "refined_letter": refined,
        "word_count": words,
        "refinement_type": refine_type,
        "generation_mode": "smart_heuristic"
    }
