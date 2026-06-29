import asyncio
from datetime import datetime

from tools.base import BaseTool


class EmailTool(BaseTool):
    """Simulates provisioning email accounts via Google Workspace."""

    name: str = 'create_email'
    display_name: str = 'Email Provisioning'

    async def execute(self, params: dict) -> dict:
        employee_name = params.get('employee_name', 'user')
        parts = employee_name.lower().split()
        email = '.'.join(parts) + '@govguard.io'

        await asyncio.sleep(1.0)

        return {
            'email': email,
            'status': 'provisioned',
            'provider': 'Google Workspace',
            'storage': '30GB',
            'security': '2FA Enabled',
            'timestamp': datetime.utcnow().isoformat(),
        }
