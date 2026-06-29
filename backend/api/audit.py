from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from database.engine import get_db
from models.audit_log import AuditLog
from schemas.audit import AuditLogResponse
import csv
from io import StringIO
from fastapi.responses import StreamingResponse

router = APIRouter(prefix='/api/audit', tags=['Audit'])

@router.get('/', response_model=List[AuditLogResponse])
async def get_audit_logs(event_type: str = None, session_id: str = None, db: AsyncSession = Depends(get_db)):
    q = select(AuditLog).order_by(AuditLog.timestamp.desc())
    if event_type:
        q = q.where(AuditLog.event_type == event_type)
    if session_id:
        q = q.where(AuditLog.session_id == session_id)
    
    result = await db.execute(q.limit(100))
    return result.scalars().all()

@router.get('/export')
async def export_audit_logs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AuditLog).order_by(AuditLog.timestamp.desc()))
    logs = result.scalars().all()
    
    f = StringIO()
    writer = csv.writer(f)
    writer.writerow(['ID', 'Session ID', 'Action ID', 'Event Type', 'Actor', 'Timestamp'])
    for log in logs:
        writer.writerow([log.id, log.session_id, log.action_id, log.event_type, log.actor, log.timestamp])
        
    f.seek(0)
    return StreamingResponse(iter([f.getvalue()]), media_type='text/csv', headers={'Content-Disposition': 'attachment; filename=audit_logs.csv'})
