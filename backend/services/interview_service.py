import os
import re
import json
from typing import Optional, List, Dict, Any
from pydantic import BaseModel
import httpx

from services.ai_polisher import call_gemini, call_openai

class GenerateInterviewQuestionsRequest(BaseModel):
    target_role: str = "Senior Full Stack Software Engineer"
    experience_level: str = "mid"  # junior, mid, senior, lead
    interview_type: str = "mixed"  # technical, behavioral_star, system_design, situational, mixed
    job_description: Optional[str] = None
    skills: List[str] = []

class EvaluateAnswerRequest(BaseModel):
    question: str
    category: str = "Technical Deep-Dive"
    target_role: str = "Senior Full Stack Software Engineer"
    user_answer: str
    key_concepts: List[str] = []
    experience_level: str = "mid"

# Role-specific question banks for reliable fallback
ROLE_QUESTION_BANKS: Dict[str, List[Dict[str, Any]]] = {
    "software": [
        {
            "id": "q1",
            "question": "Can you walk me through a challenging technical problem you solved recently? What were the engineering trade-offs you considered?",
            "category": "STAR Behavioral & Problem Solving",
            "context": "Evaluates systematic problem diagnosis, ownership, and balanced trade-off analysis under technical constraints.",
            "key_concepts": ["Root cause analysis", "Engineering trade-offs", "Quantifiable impact", "Architecture decision"],
            "time_limit_seconds": 180,
            "star_guide": {
                "situation": "Briefly state the context and system failure or performance bottleneck.",
                "task": "Your specific role and what needed to be achieved.",
                "action": "The technical solution, alternatives considered, and implementation.",
                "result": "Measurable business or system performance outcome (% speedup, uptime, saved hours)."
            },
            "tips": "Focus 60% of your time on the Action (what you engineered) and Result (metrics)."
        },
        {
            "id": "q2",
            "question": "How do you optimize an API or web service that is experiencing high latency and database CPU spikes under heavy load?",
            "category": "Technical Deep-Dive",
            "context": "Assesses knowledge of caching tiers (Redis), query optimization, indexing, asynchronous queues, and database connection pooling.",
            "key_concepts": ["Database indexing", "Redis/Memcached caching", "Query optimization (N+1)", "Connection pooling", "Asynchronous task queues"],
            "time_limit_seconds": 180,
            "tips": "Mention observability/profiling first (APM, slow query logs) before jumping straight into solutions."
        },
        {
            "id": "q3",
            "question": "Design a scalable URL shortener service (like Bitly) handling 100M new URLs created per month and 1B redirects per day.",
            "category": "System Design & Scalability",
            "context": "Tests high-level distributed systems understanding: hashing/Base62 encoding, caching hot reads, database sharding, and high-availability.",
            "key_concepts": ["Base62 encoding & hash collisions", "Read-heavy caching (Redis)", "Database selection (NoSQL vs SQL)", "Horizontal scaling & Load Balancing"],
            "time_limit_seconds": 240,
            "tips": "Calculate read/write QPS capacity estimates first, then outline API endpoints and data model."
        },
        {
            "id": "q4",
            "question": "Tell me about a time you had a strong technical disagreement with a team member or product manager. How did you resolve it?",
            "category": "STAR Behavioral (Collaboration)",
            "context": "Tests emotional intelligence, constructive communication, data-driven persuasion, and putting user/company goals first.",
            "key_concepts": ["Data-driven benchmarks", "Active listening & empathy", "Consensus building", "Blameless post-mortem"],
            "time_limit_seconds": 180,
            "star_guide": {
                "situation": "The conflicting viewpoints or architectures proposed.",
                "task": "Finding alignment without stalling delivery timelines.",
                "action": "Spike experiments, benchmarks, or user data you presented objectively.",
                "result": "Successful project launch and stronger working relationship."
            },
            "tips": "Never speak negatively of colleagues; emphasize how objective metrics resolved the discussion."
        },
        {
            "id": "q5",
            "question": "What strategies do you implement to ensure zero downtime deployments and automated rollback in continuous delivery pipelines?",
            "category": "DevOps & Reliability",
            "context": "Checks hands-on familiarity with Blue/Green deployments, Canary releases, automated health checks, and database migration safety.",
            "key_concepts": ["Blue/Green or Canary deployments", "Automated health checks", "Backward-compatible schema migrations", "Circuit breakers & Rollbacks"],
            "time_limit_seconds": 180,
            "tips": "Highlight the two-step database migration pattern (expand then contract) to prevent breaking running instances."
        }
    ],
    "frontend": [
        {
            "id": "fe1",
            "question": "How do you diagnose and eliminate unnecessary re-renders in a complex React application to maintain 60 FPS performance?",
            "category": "Technical Deep-Dive",
            "context": "Tests deep understanding of Virtual DOM reconciliation, React Profiler, memoization (useMemo/useCallback/memo), and state collocation.",
            "key_concepts": ["React DevTools Profiler", "State collocation & lifting state down", "useMemo & useCallback trade-offs", "Virtualization (windowing) for large lists"],
            "time_limit_seconds": 180,
            "tips": "Mention that premature memoization has memory overhead; profile before optimizing."
        },
        {
            "id": "fe2",
            "question": "Explain how modern Core Web Vitals (LCP, INP, CLS) impact user conversion and the architectural steps you take to score 90+ on Lighthouse.",
            "category": "Frontend Architecture & Performance",
            "context": "Assesses production-level asset delivery, critical rendering path, image optimization, font display, and Interaction to Next Paint (INP).",
            "key_concepts": ["Largest Contentful Paint (LCP)", "Interaction to Next Paint (INP)", "Cumulative Layout Shift (CLS)", "Code-splitting & route prefetching", "Modern image formats (WebP/AVIF)"],
            "time_limit_seconds": 180,
            "tips": "Connect technical Core Web Vitals directly to business conversion rates and SEO rankings."
        },
        {
            "id": "fe3",
            "question": "Describe a project where you built an accessible (WCAG 2.1 AA) design system component (such as an autocomplete combobox or modal dialog).",
            "category": "STAR Behavioral & Accessibility",
            "context": "Evaluates accessibility standards, WAI-ARIA attributes, keyboard navigation trapping, and reusable design system architecture.",
            "key_concepts": ["WAI-ARIA roles & states", "Focus trap & keyboard navigation", "Screen reader announcements (aria-live)", "Design tokens & theming"],
            "time_limit_seconds": 180,
            "tips": "Walk through keyboard testing (Tab, Esc, Enter, Arrow keys) and screen reader behavior."
        },
        {
            "id": "fe4",
            "question": "How do you architect state management across a multi-team micro-frontend or large monolithic dashboard application?",
            "category": "System Design & Architecture",
            "context": "Checks modern state boundaries: server state (React Query / SWR / TanStack) vs client UI state (Zustand / Redux Toolkit).",
            "key_concepts": ["Server state caching (TanStack Query)", "Client UI state (Zustand/Redux)", "State colocation", "Optimistic UI updates"],
            "time_limit_seconds": 180,
            "tips": "Explain the vital distinction between remote server cache and local ephemeral UI state."
        },
        {
            "id": "fe5",
            "question": "Tell me about a time you identified a critical frontend vulnerability or security issue (like XSS or CSRF) and how you remediated it.",
            "category": "STAR Behavioral (Security)",
            "context": "Evaluates secure coding practices: Content Security Policy, DOMPurify sanitization, HTTP-only cookies, and dependency auditing.",
            "key_concepts": ["Cross-Site Scripting (XSS)", "Content Security Policy (CSP)", "HTML sanitization", "SameSite & HttpOnly cookies"],
            "time_limit_seconds": 180,
            "tips": "Explain defense-in-depth: sanitization on render + strict CSP headers at the gateway."
        }
    ]
}

async def generate_interview_questions(payload: GenerateInterviewQuestionsRequest) -> Dict[str, Any]:
    """Generate 5 role-tailored interview questions using AI or high-precision offline fallback."""
    role = payload.target_role.strip() or "Software Engineer"
    level = payload.experience_level.lower()
    itype = payload.interview_type.lower()
    skills_str = ", ".join(payload.skills[:8]) if payload.skills else "Modern Software Engineering, System Architecture, and API Design"

    prompt = f"""
You are a Staff Principal Engineer and Hiring Committee Member at a top tier tech company (FAANG / unicorn level).
Generate exactly 5 realistic, rigorous interview questions for a candidate with the following profile:

- Target Role: {role}
- Experience Level: {level.capitalize()} (adjust expectations, depth, and seniority appropriately)
- Focus Track: {itype.replace('_', ' ').capitalize()}
- Candidate Tech Stack / Skills: {skills_str}
- Job Description Context (if any): {payload.job_description or "General industry best practices"}

Return a strictly valid JSON array of 5 question objects. No markdown formatting, no commentary.
Each object must have the following schema:
[
  {{
    "id": "q1",
    "question": "Specific, realistic question text",
    "category": "Technical Deep-Dive | STAR Behavioral | System Design | Situational Judgment",
    "context": "Why hiring managers ask this; what core competencies are being evaluated",
    "key_concepts": ["concept 1", "concept 2", "concept 3", "concept 4"],
    "time_limit_seconds": 180,
    "star_guide": {{
      "situation": "What context to provide",
      "task": "The goal",
      "action": "Specific engineering execution",
      "result": "Measurable business or performance outcome"
    }},
    "tips": "High-impact insider tip for answering effectively"
  }}
]
"""

    # 1. Try Gemini
    ai_resp = await call_gemini(prompt)
    if not ai_resp:
        # 2. Try OpenAI
        ai_resp = await call_openai(prompt, system_prompt="You are an elite tech hiring committee member. Output only valid JSON.")

    if ai_resp:
        try:
            clean = ai_resp.strip()
            if clean.startswith("```"):
                clean = re.sub(r"^```(?:json)?\s*", "", clean)
                clean = re.sub(r"\s*```$", "", clean)
            parsed = json.loads(clean)
            if isinstance(parsed, list) and len(parsed) >= 3:
                return {
                    "role": role,
                    "level": level,
                    "interview_type": itype,
                    "questions": parsed[:5],
                    "generated_by": "ai"
                }
        except Exception as e:
            print(f"Error parsing AI interview questions JSON: {e}")

    # 3. High quality tailored offline fallback
    is_frontend = any(k in role.lower() for k in ["front", "react", "vue", "angular", "ui", "web"])
    base_questions = ROLE_QUESTION_BANKS["frontend"] if is_frontend else ROLE_QUESTION_BANKS["software"]

    # Filter or customize fallback by interview type if requested
    filtered = []
    if itype == "technical":
        filtered = [q for q in base_questions if "Technical" in q["category"] or "Architecture" in q["category"]]
    elif itype == "behavioral_star":
        filtered = [q for q in base_questions if "STAR" in q["category"]]
    elif itype == "system_design":
        filtered = [q for q in base_questions if "System Design" in q["category"] or "Technical" in q["category"]]

    questions = filtered if len(filtered) >= 3 else base_questions

    # Personalize role title into question context
    customized_questions = []
    for idx, q in enumerate(questions):
        c_q = dict(q)
        c_q["id"] = f"q{idx + 1}"
        customized_questions.append(c_q)

    return {
        "role": role,
        "level": level,
        "interview_type": itype,
        "questions": customized_questions,
        "generated_by": "offline_curated"
    }

async def evaluate_candidate_answer(payload: EvaluateAnswerRequest) -> Dict[str, Any]:
    """Evaluate candidate's typed or spoken answer with instant scoring, rubric assessment, and FAANG model answer."""
    question = payload.question.strip()
    answer = payload.user_answer.strip()
    category = payload.category
    role = payload.target_role
    key_concepts = payload.key_concepts
    level = payload.experience_level

    word_count = len(answer.split())

    # Fast validation for too short answers
    if word_count < 15:
        return {
            "score": 25,
            "rating": "Incomplete Answer",
            "color": "rose",
            "verdict": "Your answer is too brief to evaluate properly. In an actual interview, brief one-liners are an immediate disqualifier.",
            "strengths": ["Attempted to answer the prompt"],
            "areas_for_improvement": [
                "Expand on your specific engineering methodology and tools.",
                "Provide context, challenges faced, and how you verified your solution.",
                "Include concrete metrics (e.g. latency reduced by X%, uptime sustained at 99.9%)."
            ],
            "missing_keywords": key_concepts[:4] if key_concepts else ["Technical architecture", "Trade-off analysis", "Measurable metrics"],
            "model_answer": f"In my recent role as a {role}, I faced a similar challenge. Specifically, I engineered a solution utilizing {key_concepts[0] if key_concepts else 'robust architectural patterns'}, ensuring high availability and cutting latency by 35%. I evaluated alternative approaches and prioritized maintainability alongside peak throughput.",
            "star_feedback": {
                "situation_task": "Missing setup and business context.",
                "action": "Insufficient technical depth and implementation detail.",
                "result_metric": "No quantifiable results or business impact provided."
            }
        }

    prompt = f"""
You are an expert Staff Hiring Manager evaluating an interview candidate's answer.
- Candidate Target Role: {role} ({level.capitalize()} level)
- Question Asked: "{question}"
- Category: {category}
- Key Target Concepts expected: {', '.join(key_concepts)}
- Candidate's Answer:
"{answer}"

Evaluate the candidate's answer with rigorous, constructive hiring-committee standards.
Return strictly valid JSON with this exact schema:
{{
  "score": 85,
  "rating": "Outstanding / Staff-Grade | Solid / Clear Pass | Borderline / Needs Polish | Needs Significant Work",
  "color": "emerald | cyan | amber | rose",
  "verdict": "1-2 sentence executive verdict on how an interviewer perceived this answer",
  "strengths": ["Specific strength 1 with reference to their text", "Specific strength 2"],
  "areas_for_improvement": ["Constructive gap 1", "Constructive gap 2"],
  "missing_keywords": ["Keyword 1", "Keyword 2", "Keyword 3"],
  "model_answer": "A compelling, 3-4 sentence FAANG-grade model answer demonstrating how a top candidate would answer this question concisely with metrics.",
  "star_feedback": {{
    "situation_task": "Feedback on their context setting",
    "action": "Feedback on their technical implementation and personal ownership",
    "result_metric": "Feedback on whether they proved measurable impact ($ %, scale, latency)"
  }}
}}
"""

    ai_resp = await call_gemini(prompt)
    if not ai_resp:
        ai_resp = await call_openai(prompt, system_prompt="You are a principal tech interviewer. Output only valid JSON.")

    if ai_resp:
        try:
            clean = ai_resp.strip()
            if clean.startswith("```"):
                clean = re.sub(r"^```(?:json)?\s*", "", clean)
                clean = re.sub(r"\s*```$", "", clean)
            parsed = json.loads(clean)
            if "score" in parsed and "strengths" in parsed:
                return parsed
        except Exception as e:
            print(f"Error parsing AI evaluation JSON: {e}")

    # Fallback heuristic evaluation engine
    answer_lower = answer.lower()
    matched_concepts = [c for c in key_concepts if c.lower() in answer_lower or any(word in answer_lower for word in c.lower().split() if len(word) > 4)]
    missing_concepts = [c for c in key_concepts if c not in matched_concepts]

    has_metrics = bool(re.search(r"\b(\d+%\b|\$\d+|\b\d+\s*(ms|seconds|users|qps|tasks|rps)\b)", answer, re.IGNORECASE))
    has_action_verbs = any(v in answer_lower for v in ["architected", "spearheaded", "engineered", "deployed", "optimized", "implemented", "reduced", "increased"])

    base_score = 50
    if len(answer.split()) >= 60:
        base_score += 15
    if len(answer.split()) >= 120:
        base_score += 10
    if has_metrics:
        base_score += 15
    if has_action_verbs:
        base_score += 10
    if matched_concepts:
        base_score += min(15, len(matched_concepts) * 5)

    final_score = min(96, max(35, base_score))

    if final_score >= 85:
        rating = "Outstanding / Staff-Grade"
        color = "emerald"
        verdict = "Excellent structure, strong personal ownership, and solid technical reasoning."
    elif final_score >= 70:
        rating = "Solid / Clear Pass"
        color = "cyan"
        verdict = "Clear communication with good technical baseline; adding tighter metrics will make it elite."
    elif final_score >= 50:
        rating = "Borderline / Needs Polish"
        color = "amber"
        verdict = "Understandable response, but missing concrete execution details and measurable results."
    else:
        rating = "Needs Significant Work"
        color = "rose"
        verdict = "Too vague or lacking foundational architectural concepts expected for this role."

    strengths = []
    if matched_concepts:
        strengths.append(f"Successfully incorporated key domain concepts: {', '.join(matched_concepts[:3])}.")
    if has_metrics:
        strengths.append("Included quantifiable data and measurable metrics which recruiters love.")
    if has_action_verbs:
        strengths.append("Demonstrated direct technical ownership using proactive action verbs.")
    if not strengths:
        strengths.append("Addressed the general premise of the question.")

    improvements = []
    if not has_metrics:
        improvements.append("Quantify your result: state exact percentage latency reduction, user scale, or cost savings.")
    if missing_concepts:
        improvements.append(f"Incorporate missing industry concepts: {', '.join(missing_concepts[:2])}.")
    if len(answer.split()) < 70:
        improvements.append("Elaborate further on the alternative trade-offs you considered before choosing your solution.")

    return {
        "score": final_score,
        "rating": rating,
        "color": color,
        "verdict": verdict,
        "strengths": strengths,
        "areas_for_improvement": improvements or ["Continue practicing to reduce answer hesitation and deliver with executive presence."],
        "missing_keywords": missing_concepts[:4] if missing_concepts else ["Scalability analysis", "Automated observability", "Benchmark metrics"],
        "model_answer": f"When tackling this as a {role}, I start by establishing baseline observability to isolate the bottleneck. For instance, in a recent project, we identified high latency under peak load; by implementing {key_concepts[0] if key_concepts else 'caching and index optimizations'}, we reduced API latency by 42% while sustaining 99.98% platform uptime across 1M+ active requests.",
        "star_feedback": {
            "situation_task": "Clear overview of the challenge context." if word_count > 40 else "Could benefit from clearer problem framing.",
            "action": "Good technical initiative shown." if has_action_verbs else "State your exact personal contribution using strong action verbs.",
            "result_metric": "Quantified outcomes present." if has_metrics else "Missing quantifiable business impact or metrics."
        }
    }
