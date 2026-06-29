from fastapi import APIRouter
from core.policy_engine import get_all_policies
from schemas.policy import PolicyResponse

router = APIRouter(prefix='/api/policies', tags=['Policies'])

@router.get('/', response_model=PolicyResponse)
async def get_policies():
    return get_all_policies()
