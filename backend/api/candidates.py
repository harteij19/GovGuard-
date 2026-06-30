from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, UploadFile, File
import io
import PyPDF2
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import List

from database.engine import get_db
from models.candidate import Candidate
from models.session import Session
from schemas.candidate import CandidateResponse
from agents.llm_service import extract_candidate_profile
from agents.onboarding_agent import setup_onboarding_session, execute_onboarding_session
from schemas.agent import SessionResponse

router = APIRouter(prefix='/api/candidates', tags=['Candidates'])

@router.post('/upload', response_model=CandidateResponse)
async def upload_candidate(file: UploadFile = File(...), db: AsyncSession = Depends(get_db)):
    try:
        content = await file.read()
        text = ""
        if file.filename.endswith('.pdf'):
            reader = PyPDF2.PdfReader(io.BytesIO(content))
            for page in reader.pages:
                text += page.extract_text() + "\n"
        else:
            text = content.decode('utf-8', errors='ignore')
            
        profile = extract_candidate_profile(text)
        
        candidate = Candidate(
            name=profile.get("employee_name", "Unknown"),
            role=profile.get("employee_role", "Unknown"),
            email=profile.get("email"),
            status="pending",
            skill_match_percent=profile.get("skill_match_percent"),
            experience_summary=profile.get("experience_summary"),
            key_strengths=profile.get("key_strengths"),
            missing_skills=profile.get("missing_skills"),
            why_shortlisted=profile.get("why_shortlisted"),
            risks=profile.get("risks"),
            overall_recommendation=profile.get("overall_recommendation"),
            additional_requests=profile.get("additional_requests")
        )
        db.add(candidate)
        await db.commit()
        await db.refresh(candidate)
        
        return candidate
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/', response_model=List[CandidateResponse])
async def list_candidates(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Candidate).order_by(Candidate.created_at.desc()))
    return result.scalars().all()

@router.delete('/clear')
async def clear_candidates(db: AsyncSession = Depends(get_db)):
    await db.execute(delete(Candidate))
    await db.commit()
    return {"status": "cleared"}

@router.post('/{id}/approve', response_model=SessionResponse)
async def approve_candidate(id: str, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Candidate).where(Candidate.id == id))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
        
    candidate.status = "approved"
    await db.commit()
    
    # Email sending moved to the Guardrail Approval phase (api/approvals.py)
    
    session = await setup_onboarding_session(db, candidate.name, candidate.role, candidate.additional_requests)
    session.candidate_id = candidate.id
    await db.commit()
    await db.refresh(session)
    
    background_tasks.add_task(execute_onboarding_session, session.id)
    
    from models.action import Action
    from models.plan import Plan
    actions_res = await db.execute(select(Action).where(Action.session_id == session.id).order_by(Action.order_index))
    session.actions = actions_res.scalars().all()
    if session.plan_id:
        plan_res = await db.execute(select(Plan).where(Plan.id == session.plan_id))
        session.plan = plan_res.scalar_one_or_none()
        
    return session

@router.post('/{id}/reject')
async def reject_candidate(id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Candidate).where(Candidate.id == id))
    candidate = result.scalar_one_or_none()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
        
    candidate.status = "rejected"
    await db.commit()
    
    # Send direct rejection email
    if candidate.email:
        from services.email_service import send_onboarding_email
        await send_onboarding_email(candidate.email, candidate.name, candidate.role, direct_rejection=True)
        
    return {"status": "rejected"}

