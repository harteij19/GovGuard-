import asyncio
from datetime import datetime

from tools.base import BaseTool


class FinanceTool(BaseTool):
    """Simulates granting access to financial systems and dashboards."""

    name: str = 'grant_finance_access'
    display_name: str = 'Finance Access Management'

    async def execute(self, params: dict) -> dict:
        await asyncio.sleep(1.3)

        return {
            'dashboard': 'finance-portal',
            'access_level': 'read-write',
            'systems': ['SAP Finance', 'Expense Management', 'Budget Dashboard'],
            'approval_limit': '$5,000',
            'status': 'provisioned',
            'provisioned_for': params.get('employee_name', 'user'),
            'timestamp': datetime.utcnow().isoformat(),
        }
