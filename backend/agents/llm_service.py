import json
import re
from config.settings import get_settings

settings = get_settings()

def extract_candidate_profile(resume_text: str) -> dict:
    """Mock LLM parsing of a resume to extract structured data."""
    text_lower = resume_text.lower()
    
    # Try to find a name at the beginning or use default
    name = "Candidate"
    lines = [line.strip() for line in resume_text.split('\n') if line.strip()]
    if lines:
        name = lines[0][:30] # Just grab the first line as a mock name
        
    # Determine role
    role = "Software Engineer"
    if "product" in text_lower:
        role = "Product Manager"
    elif "data" in text_lower:
        role = "Data Scientist"
    elif "design" in text_lower:
        role = "Product Designer"
    elif "security" in text_lower or "devops" in text_lower:
        role = "Security Engineer"
        
    # Determine risk requests
    additional_requests = ""
    if "devops" in text_lower or "security" in text_lower or "aws" in text_lower or "admin" in text_lower:
        additional_requests += "Needs admin access. "
    if "finance" in text_lower or "accounting" in text_lower:
        additional_requests += "Needs finance access. "
        
    # Explainable AI fields mock extraction
    skill_match_percent = 85
    key_strengths = ["Strong problem solving"]
    missing_skills = []
    risks = []
    why_shortlisted = "Strong relevant experience found in resume."
    overall_recommendation = "Recommended for interview."
    
    if "security" in text_lower:
        skill_match_percent = 95
        key_strengths.extend(["Security architecture", "Threat modeling"])
        why_shortlisted = "Exceptional security background matches requirements perfectly."
        overall_recommendation = "Highly Recommended"
    elif "python" in text_lower or "react" in text_lower:
        skill_match_percent = 80
        key_strengths.extend(["Python", "React"])
    
    if "aws" not in text_lower and role in ["Security Engineer", "Software Engineer"]:
        missing_skills.append("Cloud Infrastructure (AWS)")
        
    if "finance" in text_lower:
        risks.append("Needs high-privilege financial access - strict approval required")

    return {
        "employee_name": name,
        "employee_role": role,
        "additional_requests": additional_requests.strip(),
        "skill_match_percent": skill_match_percent,
        "experience_summary": f"{name} appears to have a solid background suitable for a {role} position.",
        "key_strengths": key_strengths,
        "missing_skills": missing_skills,
        "why_shortlisted": why_shortlisted,
        "risks": risks,
        "overall_recommendation": overall_recommendation
    }


async def generate_onboarding_plan(employee_name: str, employee_role: str, additional_requests: str = None) -> list[dict]:
    role_lower = employee_role.lower()
    
    tasks = [
        {'tool_name': 'create_email', 'description': f'Provision email for {employee_name}', 'params': {'name': employee_name}},
        {'tool_name': 'create_slack', 'description': f'Create Slack account for {employee_name}', 'params': {'name': employee_name}},
        {'tool_name': 'schedule_orientation', 'description': f'Schedule orientation for {employee_name}', 'params': {'name': employee_name}},
        {'tool_name': 'add_to_team', 'description': f'Add {employee_name} to engineering team', 'params': {'name': employee_name, 'role': employee_role}},
        {'tool_name': 'update_hr_database', 'description': f'Update HR records for {employee_name}', 'params': {'name': employee_name, 'role': employee_role}},
        {'tool_name': 'add_to_directory', 'description': f'Add {employee_name} to corporate directory', 'params': {'name': employee_name, 'role': employee_role}},
        {'tool_name': 'send_welcome_email', 'description': f'Send welcome email to {employee_name}', 'params': {'name': employee_name}}
    ]

    if additional_requests:
        req_lower = additional_requests.lower()
        if 'admin' in req_lower:
            tasks.append({'tool_name': 'grant_admin_access', 'description': f'Grant admin access for {employee_name}', 'params': {'name': employee_name}})
        if 'finance' in req_lower:
            tasks.append({'tool_name': 'grant_finance_access', 'description': f'Grant finance access for {employee_name}', 'params': {'name': employee_name}})
            
    return tasks
