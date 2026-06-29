from .email_tool import EmailTool
from .slack_tool import SlackTool
from .calendar_tool import CalendarTool
from .hr_database_tool import HRDatabaseTool
from .admin_tool import AdminTool
from .finance_tool import FinanceTool
from .directory_tool import DirectoryTool

TOOL_REGISTRY = {
    'create_email': EmailTool(),
    'create_slack': SlackTool(),
    'schedule_orientation': CalendarTool(),
    'add_to_team': SlackTool(),
    'send_welcome_email': EmailTool(),
    'update_hr_database': HRDatabaseTool(),
    'add_to_directory': DirectoryTool(),
    'grant_admin_access': AdminTool(),
    'grant_finance_access': FinanceTool(),
}
