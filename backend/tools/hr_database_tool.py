import asyncio
import random
from datetime import datetime, date, timedelta

from tools.base import BaseTool


class HRDatabaseTool(BaseTool):
    """Simulates updating the HR database with new employee records."""

    name: str = 'update_hr_database'
    display_name: str = 'HR Database'

    async def execute(self, params: dict) -> dict:
        employee_name = params.get('employee_name', 'user')
        employee_role = params.get('employee_role', 'Employee')

        await asyncio.sleep(1.2)

        start_date = (date.today() + timedelta(days=7)).isoformat()

        return {
            'employee_id': f'EMP-{random.randint(10000, 99999)}',
            'name': employee_name,
            'department': employee_role,
            'title': employee_role,
            'start_date': start_date,
            'manager': 'Engineering Lead',
            'benefits_enrolled': True,
            'payroll_setup': True,
            'status': 'active',
            'timestamp': datetime.utcnow().isoformat(),
        }
