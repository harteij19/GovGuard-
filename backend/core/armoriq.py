import json
from uuid import uuid4
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from models.plan import Plan
from models.action import Action
from models.approval import Approval
from models.receipt import Receipt
from models.audit_log import AuditLog
from core.crypto import hash_data, sign_data, verify_signature, generate_receipt_hash
from core.policy_engine import evaluate_action


async def capture_plan(db: AsyncSession, session_id: str, actions: list[dict]) -> Plan:
    """Sign and persist an action plan, creating an audit trail entry."""
    actions_json = json.dumps(actions, sort_keys=True)
    actions_hash = hash_data(actions_json)
    signature = sign_data(actions_hash)

    plan = Plan(
        id=uuid4().hex,
        session_id=session_id,
        actions_hash=actions_hash,
        signature=signature,
        status='signed',
        raw_plan=actions,
        created_at=datetime.utcnow(),
    )
    db.add(plan)
    await db.flush()

    audit = AuditLog(
        id=uuid4().hex,
        session_id=session_id,
        event_type='plan_signed',
        actor='ArmorIQ',
        details={
            'session_id': session_id,
            'actions_hash': actions_hash,
            'action_count': len(actions),
        },
        timestamp=datetime.utcnow(),
    )
    db.add(audit)
    await db.flush()

    return plan


async def invoke(db: AsyncSession, session_id: str, action: Action, plan: Plan) -> dict:
    """Evaluate an action against policy and either allow it or hold it for approval."""
    if not verify_signature(plan.actions_hash, plan.signature):
        return {'status': 'rejected', 'reason': 'Plan signature verification failed'}

    evaluation = evaluate_action(action.tool_name)

    if evaluation['allowed']:
        audit = AuditLog(
            id=uuid4().hex,
            session_id=session_id,
            action_id=action.id,
            event_type='action_started',
            actor='ArmorIQ',
            details={
                'tool': action.tool_name,
                'risk_score': evaluation['risk_score'],
            },
            timestamp=datetime.utcnow(),
        )
        db.add(audit)
        await db.flush()
        return {
            'status': 'allowed',
            'risk_score': evaluation['risk_score'],
            'category': evaluation['category'],
        }
    else:
        approval = Approval(
            id=uuid4().hex,
            action_id=action.id,
            session_id=session_id,
            reason=evaluation['reason'],
            risk_score=evaluation['risk_score'],
            status='pending',
            created_at=datetime.utcnow(),
        )
        db.add(approval)
        await db.flush()

        audit = AuditLog(
            id=uuid4().hex,
            session_id=session_id,
            action_id=action.id,
            event_type='action_held',
            actor='ArmorIQ',
            details={
                'tool': action.tool_name,
                'risk_score': evaluation['risk_score'],
                'reason': evaluation['reason'],
                'approval_id': approval.id,
            },
            timestamp=datetime.utcnow(),
        )
        db.add(audit)
        await db.flush()

        return {
            'status': 'held',
            'reason': evaluation['reason'],
            'risk_score': evaluation['risk_score'],
            'approval_id': approval.id,
            'category': evaluation['category'],
        }


async def approve_action(db: AsyncSession, approval_id: str, approver: str) -> Receipt:
    """Approve a held action, generating a cryptographic receipt."""
    result = await db.execute(select(Approval).where(Approval.id == approval_id))
    approval = result.scalar_one_or_none()

    if not approval or approval.status != 'pending':
        raise ValueError('Approval not found or not pending')

    approval.status = 'approved'
    approval.approver = approver
    approval.approved_at = datetime.utcnow()

    now_str = str(datetime.utcnow())
    receipt_hash = generate_receipt_hash(approval.action_id, approver, now_str)
    approval.receipt_hash = receipt_hash

    receipt = Receipt(
        id=uuid4().hex,
        approval_id=approval_id,
        action_hash=receipt_hash,
        approver=approver,
        signature=sign_data(receipt_hash),
        timestamp=datetime.utcnow(),
        verification_status='valid',
    )
    db.add(receipt)
    await db.flush()

    audit = AuditLog(
        id=uuid4().hex,
        session_id=approval.session_id,
        action_id=approval.action_id,
        event_type='action_approved',
        actor=approver,
        details={
            'approval_id': approval_id,
            'action_id': approval.action_id,
            'receipt_id': receipt.id,
        },
        timestamp=datetime.utcnow(),
    )
    db.add(audit)
    await db.flush()

    return receipt


async def reject_action(db: AsyncSession, approval_id: str, reason: str) -> None:
    """Reject a held action with a reason, logging the event."""
    result = await db.execute(select(Approval).where(Approval.id == approval_id))
    approval = result.scalar_one_or_none()

    if not approval:
        raise ValueError('Approval not found')

    approval.status = 'rejected'
    approval.rejection_reason = reason
    approval.rejected_at = datetime.utcnow()

    audit = AuditLog(
        id=uuid4().hex,
        session_id=approval.session_id,
        action_id=approval.action_id,
        event_type='action_rejected',
        actor='Security Admin',
        details={
            'approval_id': approval_id,
            'action_id': approval.action_id,
            'reason': reason,
        },
        timestamp=datetime.utcnow(),
    )
    db.add(audit)
    await db.flush()
