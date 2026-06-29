import asyncio
from datetime import datetime, date, timedelta
from uuid import uuid4

from tools.base import BaseTool


class CalendarTool(BaseTool):
    """Simulates scheduling orientation events on the corporate calendar."""

    name: str = 'schedule_orientation'
    display_name: str = 'Calendar Management'

    async def execute(self, params: dict) -> dict:
        employee_name = params.get('employee_name', 'New Hire')

        today = date.today()
        days_ahead = (7 - today.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        next_monday = today + timedelta(days=days_ahead)

        await asyncio.sleep(0.7)

        return {
            'event_id': 'EVT-' + uuid4().hex[:8].upper(),
            'title': f'New Hire Orientation - {employee_name}',
            'date': next_monday.isoformat(),
            'time': '10:00 AM',
            'duration': '2 hours',
            'location': 'Conference Room A / Zoom',
            'calendar_link': f'https://calendar.govguard.io/evt/{uuid4().hex[:8]}',
            'attendees': [employee_name, 'HR Team', 'Engineering Lead'],
            'timestamp': datetime.utcnow().isoformat(),
        }
