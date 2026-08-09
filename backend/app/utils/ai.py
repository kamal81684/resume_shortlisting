from groq import Groq
import json
import re

from app.config.settings import GROQ_API_KEY

client = Groq(api_key=GROQ_API_KEY)


def extract_json(text):
    text = text.strip()

    match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if match:
        text = match.group(1).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        return json.loads(text[start:end + 1])

    raise ValueError(f"Could not parse JSON from model response: {text[:500]}")


def evaluate_resume(resume_text, job_description):

    prompt = f"""
You are an AI resume evaluator.

Compare the candidate's resume against the job description.

JOB DESCRIPTION:
{job_description}

RESUME:
{resume_text}

Evaluate the candidate using these four dimensions:

1. Skill Match
   Compare required job skills with skills demonstrated
   in the resume.

2. Experience
   Evaluate how relevant the candidate's experience is
   to the job.

3. Projects
   Evaluate how relevant the candidate's projects are
   to the job.

4. Achievements
   Evaluate relevant measurable achievements, leadership,
   competitions, certifications, or impact.

Give each dimension a score from 0 to 100.

Return ONLY valid JSON:

{{
    "breakdown": {{
        "skill_match": 0,
        "experience": 0,
        "projects": 0,
        "achievements": 0
    }},
    "matched_skills": [],
    "missing_skills": [],
    "strengths": [],
    "weaknesses": [],
    "recommendation": ""
}}

Rules:

- All scores must be between 0 and 100.
- Do not calculate a final score.
- Do not invent skills or experience.
- matched_skills should contain relevant skills
  demonstrated in both the job and resume.
- missing_skills should contain important requirements
  not demonstrated in the resume.
- strengths should contain 2-4 concise points.
- weaknesses should contain 2-4 concise points.
- recommendation must be exactly:
  "Shortlist", "Maybe", or "Reject".
- Return JSON only.
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    result = response.choices[0].message.content

    return extract_json(result)