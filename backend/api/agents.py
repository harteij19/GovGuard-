from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, UploadFile, File
import io
import PyPDF2
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from database.engine import get_db
from models.session import Session
from models.action import Action
from models.plan import Plan
from schemas.agent import OnboardRequest, SessionResponse, SessionListItem
from agents.onboarding_agent import setup_onboarding_session, execute_onboarding_session, resume_session_execution
from agents.llm_service import extract_candidate_profile

router = APIRouter(prefix='/api/agents', tags=['Agents'])


@router.post('/onboard', response_model=SessionResponse)
async def onboard(req: OnboardRequest, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    try:
        session = await setup_onboarding_session(db, req.employee_name, req.employee_role, req.additional_requests)
        # trigger background task
        background_tasks.add_task(execute_onboarding_session, session.id)
        
        # Load relationships for immediate return
        actions_res = await db.execute(select(Action).where(Action.session_id == session.id).order_by(Action.order_index))
        session.actions = actions_res.scalars().all()
        
        if session.plan_id:
            plan_res = await db.execute(select(Plan).where(Plan.id == session.plan_id))
            session.plan = plan_res.scalar_one_or_none()
            
        return session
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/sessions', response_model=List[SessionListItem])
async def list_sessions(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).order_by(Session.created_at.desc()))
    sessions = result.scalars().all()
    items = []
    for s in sessions:
        action_count_res = await db.execute(select(Action).where(Action.session_id == s.id))
        actions = action_count_res.scalars().all()
        held_count = sum(1 for a in actions if a.status == 'held')
        items.append({
            'id': s.id,
            'employee_name': s.employee_name,
            'employee_role': s.employee_role,
            'status': s.status,
            'created_at': s.created_at,
            'action_count': len(actions),
            'held_count': held_count
        })
    return items

@router.get('/sessions/{session_id}', response_model=SessionResponse)
async def get_session(session_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail='Session not found')
    
    actions_res = await db.execute(select(Action).where(Action.session_id == session_id).order_by(Action.order_index))
    session.actions = actions_res.scalars().all()
    
    if session.plan_id:
        plan_res = await db.execute(select(Plan).where(Plan.id == session.plan_id))
        session.plan = plan_res.scalar_one_or_none()
    
    return session

@router.post('/sessions/{session_id}/resume', response_model=dict)
async def resume(session_id: str, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    try:
        # Just update status and fire background task
        result = await db.execute(select(Session).where(Session.id == session_id))
        session = result.scalar_one_or_none()
        if session:
            session.status = 'executing'
            await db.commit()
            
        background_tasks.add_task(resume_session_execution, session_id)
        return {"status": "resumed", "session_id": session_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
