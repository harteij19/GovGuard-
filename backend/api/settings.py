from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from database.engine import get_db
from database.init_db import init_database
from config.settings import get_settings
from schemas.settings import SettingsResponse

router = APIRouter(prefix='/api/settings', tags=['Settings'])
settings = get_settings()

@router.get('/', response_model=SettingsResponse)
async def get_app_settings():
    return SettingsResponse(
        demo_mode=settings.DEMO_MODE,
        model_name='GovGuard Native Intelligence',
        risk_threshold=50,
        auto_approve=False,
        theme='dark'
    )

@router.post('/reset')
async def reset_demo(db: AsyncSession = Depends(get_db)):
    await init_database()
    return {'status': 'reset successful'}

@router.put('/')
async def update_settings(update: dict):
    # In a real app this would save to DB/Config
    return {"status": "success"}
