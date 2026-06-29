import asyncio
import json
from uuid import uuid4
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.engine import async_session_maker
from models.session import Session
from models.action import Action
from schemas.agent import SessionResponse, ActionResponse, PlanResponse
from agents.llm_service import generate_onboarding_plan
from core.armoriq import capture_plan, invoke
import tools.email_tool as email_tool
import tools.slack_tool as slack_tool
import tools.calendar_tool as calendar_tool
import tools.hr_database_tool as hr_tool
import tools.admin_tool as admin_tool
import tools.finance_tool as finance_tool
import tools.directory_tool as dir_tool

TOOL_MAP = {
    'create_email': email_tool.EmailTool(),
    'create_slack': slack_tool.SlackTool(),
    'schedule_orientation': calendar_tool.CalendarTool(),
    'add_to_team': hr_tool.HRDatabaseTool(), 
    'update_hr_database': hr_tool.HRDatabaseTool(),
    'add_to_directory': dir_tool.DirectoryTool(),
    'send_welcome_email': email_tool.EmailTool(),
    'grant_admin_access': admin_tool.AdminTool(),
    'grant_finance_access': finance_tool.FinanceTool()
}

async def execute_action(db: AsyncSession, action: Action, plan) -> bool:
    eval_result = await invoke(db, action.session_id, action, plan)
    
    if eval_result['status'] == 'allowed':
        tool = TOOL_MAP.get(action.tool_name)
        if tool:
            result = await tool.execute(action.result or {})
            action.result = result
        action.status = 'completed'
        action.completed_at = datetime.utcnow()
        await db.commit()
        return True
    else:
        action.status = 'held'
        await db.commit()
        return False

async def setup_onboarding_session(db: AsyncSession, employee_name: str, employee_role: str, additional_requests: str = None):
    # Step 1: Create Session synchronously
    session_id = uuid4().hex
    session_model = Session(
        id=session_id,
        employee_name=employee_name,
        employee_role=employee_role,
        status='planning',
        additional_requests=additional_requests,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(session_model)
    await db.flush() # flush to get session_id

    # Step 2: Call LLM for Plan
    tasks = await generate_onboarding_plan(employee_name, employee_role, additional_requests)
    
    # Step 3: Create Action records
    db_actions = []
    for idx, t in enumerate(tasks):
        action = Action(
            id=uuid4().hex,
            session_id=session_id,
            plan_id='temp', 
            tool_name=t['tool_name'],
            description=t['description'],
            status='pending',
            order_index=idx,
            created_at=datetime.utcnow()
        )
        db_actions.append(action)
    
    # Step 4: Capture Plan via ArmorIQ
    plan = await capture_plan(db, session_id, tasks)
    session_model.plan_id = plan.id
    
    for a in db_actions:
        a.plan_id = plan.id
        db.add(a)
    
    session_model.status = 'executing'
    await db.commit()

    # Refresh to return
    result = await db.execute(select(Session).where(Session.id == session_id))
    return result.scalar_one()

async def execute_onboarding_session(session_id: str):
    """Background task to execute the actions one by one."""
    async with async_session_maker() as db:
        result = await db.execute(select(Session).where(Session.id == session_id))
        session_model = result.scalar_one_or_none()
        if not session_model:
            return

        actions_result = await db.execute(select(Action).where(Action.session_id == session_id).order_by(Action.order_index))
        db_actions = actions_result.scalars().all()

        from models.plan import Plan
        plan_res = await db.execute(select(Plan).where(Plan.id == session_model.plan_id))
        plan = plan_res.scalar_one()

        held = False
        for a in db_actions:
            a.status = 'executing'
            a.started_at = datetime.utcnow()
            await db.commit()
            
            success = await execute_action(db, a, plan)
            if not success:
                session_model.status = 'held'
                held = True
                break
                
            session_model.current_step += 1
            await db.commit()
            
        if not held:
            session_model.status = 'completed'
            
        session_model.updated_at = datetime.utcnow()
        await db.commit()

async def resume_session_execution(session_id: str):
    """Background task to resume an held session."""
    async with async_session_maker() as db:
        result = await db.execute(select(Session).where(Session.id == session_id))
        session = result.scalar_one_or_none()
        if not session:
            return
        
        from models.approval import Approval
        actions_result = await db.execute(select(Action).where(Action.session_id == session_id).order_by(Action.order_index))
        actions = actions_result.scalars().all()
        
        from models.plan import Plan
        plan_res = await db.execute(select(Plan).where(Plan.id == session.plan_id))
        plan = plan_res.scalar_one()
        
        held = False
        for a in actions:
            if a.status == 'held':
                app_res = await db.execute(select(Approval).where(Approval.action_id == a.id))
                approval = app_res.scalar_one_or_none()
                if approval and approval.status == 'approved':
                    a.status = 'executing'
                    await db.commit()
                    tool = TOOL_MAP.get(a.tool_name)
                    if tool:
                        res = await tool.execute(a.result or {})
                        a.result = res
                    a.status = 'completed'
                    a.completed_at = datetime.utcnow()
                    session.current_step += 1
                    await db.commit()
                elif approval and approval.status == 'rejected':
                    a.status = 'rejected'
                    a.completed_at = datetime.utcnow()
                    session.current_step += 1
                    await db.commit()
                else:
                    held = True
                    break
            elif a.status == 'pending':
                a.status = 'executing'
                a.started_at = datetime.utcnow()
                await db.commit()
                success = await execute_action(db, a, plan)
                if not success:
                    session.status = 'held'
                    held = True
                    break
                session.current_step += 1
                await db.commit()

        if not held:
            session.status = 'completed'
            
        session.updated_at = datetime.utcnow()
        await db.commit()
