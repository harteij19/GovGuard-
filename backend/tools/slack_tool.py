import asyncio
from datetime import datetime

from tools.base import BaseTool


class SlackTool(BaseTool):
    """Simulates provisioning Slack accounts and adding users to channels."""

    name: str = 'create_slack'
    display_name: str = 'Slack Provisioning'

    async def execute(self, params: dict) -> dict:
        employee_name = params.get('employee_name', 'user')
        username = '@' + '.'.join(employee_name.lower().split())

        await asyncio.sleep(0.8)

        return {
            'username': username,
            'workspace': 'govguard-hq',
            'channels': ['#general', '#engineering', '#new-hires'],
            'status': 'active',
            'profile_created': True,
            'timestamp': datetime.utcnow().isoformat(),
        }
