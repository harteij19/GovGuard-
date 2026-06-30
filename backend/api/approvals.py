from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from database.engine import get_db
from models.approval import Approval
from models.action import Action
from models.session import Session
from models.candidate import Candidate
from schemas.approval import ApprovalResponse, ApproveRequest, RejectRequest, ReceiptResponse
from core.armoriq import approve_action, reject_action

router = APIRouter(prefix='/api/approvals', tags=['Approvals'])

@router.get('/', response_model=List[ApprovalResponse])
async def get_approvals(status: str = None, db: AsyncSession = Depends(get_db)):
    q = select(Approval, Action, Session).join(Action, Approval.action_id == Action.id).join(Session, Approval.session_id == Session.id).order_by(Approval.created_at.desc())
    result = await db.execute(q)
    rows = result.all()
    
    responses = []
    for app, act, sess in rows:
        if status and app.status != status:
            continue
        responses.append({
            'id': app.id,
            'action_id': app.action_id,
            'session_id': app.session_id,
            'reason': app.reason,
            'risk_score': app.risk_score,
            'required_approver': app.required_approver,
            'status': app.status,
            'approver': app.approver,
            'approved_at': app.approved_at,
            'receipt_hash': app.receipt_hash,
            'created_at': app.created_at,
            'action': act,
            'employee_name': sess.employee_name
        })
    return responses

@router.post('/{approval_id}/approve', response_model=ReceiptResponse)
async def approve(approval_id: str, req: ApproveRequest, db: AsyncSession = Depends(get_db)):
    try:
        # Fetch candidate info to send email
        q = select(Approval, Session, Candidate).join(Session, Approval.session_id == Session.id).join(Candidate, Session.candidate_id == Candidate.id).where(Approval.id == approval_id)
        res = await db.execute(q)
        row = res.first()

        receipt = await approve_action(db, approval_id, req.approver)
        await db.commit()
        
        if row:
            app, sess, cand = row
            if cand and cand.email:
                from services.email_service import send_onboarding_email
                await send_onboarding_email(cand.email, cand.name, cand.role, approved_admin=True)
                
        return receipt
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/{approval_id}/reject')
async def reject(approval_id: str, req: RejectRequest, db: AsyncSession = Depends(get_db)):
    try:
        # Fetch candidate info to send email
        q = select(Approval, Session, Candidate).join(Session, Approval.session_id == Session.id).join(Candidate, Session.candidate_id == Candidate.id).where(Approval.id == approval_id)
        res = await db.execute(q)
        row = res.first()

        await reject_action(db, approval_id, req.reason)
        await db.commit()
        
        if row:
            app, sess, cand = row
            if cand and cand.email:
                from services.email_service import send_onboarding_email
                await send_onboarding_email(cand.email, cand.name, cand.role, approved_admin=False, rejected=True)

        return {'status': 'rejected'}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
