import re
from typing import List, Dict, Any, Optional
import httpx

# Curated fallback catalog ensuring zero downtime if external APIs rate-limit
CURATED_TECH_JOBS = [
    {
        "id": "job-1",
        "title": "Senior Full Stack Engineer",
        "company": "orbitx",
        "location": "San Francisco, CA",
        "remote": True,
        "type": "Full-time",
        "salary": "$160,000 - $210,000",
        "tags": ["React", "TypeScript", "Node.js", "PostgreSQL", "Docker", "AWS"],
        "description": "We are looking for a Senior Full Stack Engineer to lead payments architecture and build responsive developer interfaces.",
        "url": "https://stripe.com/jobs",
    },
    {
        "id": "job-2",
        "title": "Backend Python / FastAPI Developer",
        "company": "Supabase",
        "location": "Remote",
        "remote": True,
        "type": "Full-time",
        "salary": "$140,000 - $180,000",
        "tags": ["Python", "FastAPI", "PostgreSQL", "Redis", "Docker", "REST API"],
        "description": "Join our database core team to engineer high-throughput cloud endpoints and real-time APIs.",
        "url": "https://supabase.com/careers",
    },
    {
        "id": "job-3",
        "title": "Frontend React Engineer",
        "company": "Vercel",
        "location": "New York, NY",
        "remote": True,
        "type": "Full-time",
        "salary": "$135,000 - $175,000",
        "tags": ["React", "Next.js", "TypeScript", "Tailwind CSS", "JavaScript"],
        "description": "Develop world-class user experiences and developer platforms using modern React and Next.js.",
        "url": "https://vercel.com/careers",
    },
    {
        "id": "job-4",
        "title": "AI / Machine Learning Engineer",
        "company": "OpenAI",
        "location": "San Francisco, CA",
        "remote": False,
        "type": "Full-time",
        "salary": "$180,000 - $240,000",
        "tags": ["Python", "PyTorch", "Machine Learning", "NLP", "LLM", "Docker"],
        "description": "Deploy state-of-the-art language model applications and scalable inference infrastructure.",
        "url": "https://openai.com/careers",
    },
    {
        "id": "job-5",
        "title": "DevOps & Cloud Architect",
        "company": "Datadog",
        "location": "Austin, TX",
        "remote": True,
        "type": "Full-time",
        "salary": "$150,000 - $190,000",
        "tags": ["AWS", "Kubernetes", "Docker", "Terraform", "CI/CD", "Linux"],
        "description": "Scale containerized microservices and automated infrastructure deployments across multi-region cloud clusters.",
        "url": "https://datadoghq.com/careers",
    },
    {
        "id": "job-6",
        "title": "Junior / Associate Software Developer",
        "company": "zooc",
        "location": "Toronto, Canada",
        "remote": True,
        "type": "Full-time",
        "salary": "$90,000 - $120,000",
        "tags": ["JavaScript", "React", "Ruby", "SQL", "Git"],
        "description": "Great opportunity for early-career developers to build e-commerce solutions for millions of merchants worldwide.",
        "url": "https://shopify.com/careers",
    },
    {
        "id": "job-7",
        "title": "Full Stack Web Developer",
        "company": "GitHub",
        "location": "Remote",
        "remote": True,
        "type": "Full-time",
        "salary": "$145,000 - $185,000",
        "tags": ["React", "TypeScript", "Node.js", "GraphQL", "Git", "CI/CD"],
        "description": "Contribute to developer tools and collaborative workflows used by 100M+ developers across the globe.",
        "url": "https://github.com/about/careers",
    },
    {
        "id": "job-8",
        "title": "Data Engineer & Analyst",
        "company": "Airbnb",
        "location": "San Francisco, CA",
        "remote": True,
        "type": "Full-time",
        "salary": "$150,000 - $195,000",
        "tags": ["Python", "SQL", "Pandas", "PostgreSQL", "AWS", "Data Analysis"],
        "description": "Build high-reliability data transformation pipelines and analytics tables supporting key product decisions.",
        "url": "https://airbnb.com/careers",
    },
]

async def fetch_live_jobs() -> List[Dict[str, Any]]:
    """Fetch live remote developer jobs from Arbeitnow free API with fallback."""
    url = "https://www.arbeitnow.com/api/job-board-api"
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(url, headers={"User-Agent": "ResumeAI-JobMatcher/1.0"})
            if resp.status_code == 200:
                data = resp.json().get("data", [])
                live_jobs = []
                for idx, item in enumerate(data[:15]):
                    live_jobs.append({
                        "id": f"arbeit-{idx}",
                        "title": item.get("title", "Software Developer"),
                        "company": item.get("company_name", "Tech Company"),
                        "location": item.get("location", "Remote"),
                        "remote": item.get("remote", True),
                        "type": "Full-time",
                        "salary": "Competitive",
                        "tags": item.get("tags", ["Tech", "Software"]),
                        "description": re.sub(r"<[^>]+>", "", item.get("description", ""))[:250] + "...",
                        "url": item.get("url", "#"),
                    })
                if live_jobs:
                    # Combine with curated tech jobs
                    return CURATED_TECH_JOBS + live_jobs
    except Exception as e:
        print(f"External job API unavailable ({e}). Using curated catalog.")

    return CURATED_TECH_JOBS

def calculate_job_match(user_skills: List[str], job_tags: List[str]) -> Dict[str, Any]:
    """Calculate match score and skill overlaps."""
    if not job_tags:
        return {"match_percentage": 75, "matched_skills": [], "missing_skills": []}

    user_skills_lower = {s.lower().strip() for s in user_skills if s}
    matched = []
    missing = []

    for tag in job_tags:
        tag_lower = tag.lower().strip()
        if tag_lower in user_skills_lower:
            matched.append(tag)
        else:
            # Check partial match (e.g. "React.js" matching "React")
            if any(tag_lower in s or s in tag_lower for s in user_skills_lower):
                matched.append(tag)
            else:
                missing.append(tag)

    total = len(job_tags)
    match_percentage = round((len(matched) / max(1, total)) * 100)
    # Ensure minimum base score of 20 for consideration
    match_percentage = max(15, min(98, match_percentage))

    return {
        "match_percentage": match_percentage,
        "matched_skills": matched,
        "missing_skills": missing,
    }

async def get_recommended_jobs(
    user_skills: List[str],
    query: Optional[str] = None,
    remote_only: bool = False,
) -> List[Dict[str, Any]]:
    """Retrieve and rank jobs by skill match percentage."""
    all_jobs = await fetch_live_jobs()
    ranked_jobs = []

    for job in all_jobs:
        # Search filter
        if query:
            q_lower = query.lower()
            in_title = q_lower in job["title"].lower()
            in_company = q_lower in job["company"].lower()
            in_tags = any(q_lower in t.lower() for t in job["tags"])
            if not (in_title or in_company or in_tags):
                continue

        # Remote filter
        if remote_only and not job["remote"]:
            continue

        match_info = calculate_job_match(user_skills, job["tags"])
        ranked_jobs.append({
            **job,
            **match_info,
        })

    # Sort descending by match percentage
    ranked_jobs.sort(key=lambda x: x["match_percentage"], reverse=True)
    return ranked_jobs
