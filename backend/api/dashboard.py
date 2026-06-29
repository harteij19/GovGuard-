from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database.engine import get_db
from models.session import Session
from models.approval import Approval
from models.action import Action
from models.audit_log import AuditLog
from schemas.dashboard import MetricsResponse, ActivityResponse, ActivityItem

router = APIRouter(prefix='/api/dashboard', tags=['Dashboard'])

@router.get('/metrics', response_model=MetricsResponse)
async def get_metrics(db: AsyncSession = Depends(get_db)):
    running = await db.execute(select(func.count(Session.id)).where(Session.status == 'executing'))
    pending = await db.execute(select(func.count(Approval.id)).where(Approval.status == 'pending'))
    completed = await db.execute(select(func.count(Action.id)).where(Action.status == 'completed'))
    held = await db.execute(select(func.count(Action.id)).where(Action.status == 'held'))
    total_sess = await db.execute(select(func.count(Session.id)))
    approved = await db.execute(select(func.count(Approval.id)).where(Approval.status == 'approved'))
    rejected = await db.execute(select(func.count(Approval.id)).where(Approval.status == 'rejected'))
    avg_risk = await db.execute(select(func.avg(Action.risk_score)))
    
    return MetricsResponse(
        running_agents=running.scalar() or 0,
        pending_approvals=pending.scalar() or 0,
        completed_actions=completed.scalar() or 0,
        held_actions=held.scalar() or 0,
        total_sessions=total_sess.scalar() or 0,
        approved_actions=approved.scalar() or 0,
        rejected_actions=rejected.scalar() or 0,
        avg_risk_score=avg_risk.scalar() or 0.0
    )

@router.get('/activity', response_model=ActivityResponse)
async def get_activity(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AuditLog).order_by(AuditLog.timestamp.desc()).limit(20))
    logs = result.scalars().all()
    
    items = []
    for log in logs:
        desc = f"{log.actor} performed {log.event_type}"
        if log.details and 'tool' in log.details:
            desc = f"Agent attempting {log.details['tool']}"
        items.append(ActivityItem(
            id=log.id,
            event_type=log.event_type,
            description=desc,
            timestamp=log.timestamp,
            status='success' if 'held' not in log.event_type else 'warning',
            session_id=log.session_id
        ))
    return ActivityResponse(items=items)
