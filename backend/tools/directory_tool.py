import asyncio
import random
from datetime import datetime
from uuid import uuid4

from tools.base import BaseTool


class DirectoryTool(BaseTool):
    """Simulates adding employees to the corporate directory."""

    name: str = 'add_to_directory'
    display_name: str = 'Corporate Directory'

    async def execute(self, params: dict) -> dict:
        employee_name = params.get('employee_name', 'user')
        employee_role = params.get('employee_role', 'Employee')
        email = '.'.join(employee_name.lower().split()) + '@govguard.io'

        await asyncio.sleep(0.6)

        return {
            'listing_id': 'DIR-' + uuid4().hex[:8].upper(),
            'directory': 'Corporate Directory',
            'name': employee_name,
            'department': employee_role,
            'office': 'Bangalore HQ - Floor 3',
            'extension': f'x{random.randint(1000, 9999)}',
            'email': email,
            'status': 'listed',
            'timestamp': datetime.utcnow().isoformat(),
        }
