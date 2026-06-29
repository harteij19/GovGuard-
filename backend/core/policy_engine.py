ALLOWED_ACTIONS = {
    'create_email': {'display_name': 'Provision Email Account', 'risk_score': 15, 'category': 'communication'},
    'create_slack': {'display_name': 'Create Slack Account', 'risk_score': 10, 'category': 'communication'},
    'schedule_orientation': {'display_name': 'Schedule Orientation', 'risk_score': 5, 'category': 'calendar'},
    'add_to_team': {'display_name': 'Add to Team', 'risk_score': 20, 'category': 'organization'},
    'send_welcome_email': {'display_name': 'Send Welcome Email', 'risk_score': 5, 'category': 'communication'},
    'update_hr_database': {'display_name': 'Update HR Records', 'risk_score': 25, 'category': 'database'},
    'add_to_directory': {'display_name': 'Add to Directory', 'risk_score': 10, 'category': 'organization'},
}

RESTRICTED_ACTIONS = {
    'grant_admin_access': {'display_name': 'Grant Admin Access', 'risk_score': 85, 'category': 'security'},
    'grant_finance_access': {'display_name': 'Grant Finance Access', 'risk_score': 75, 'category': 'finance'},
    'modify_security_settings': {'display_name': 'Modify Security', 'risk_score': 95, 'category': 'security'},
    'delete_user': {'display_name': 'Delete User Account', 'risk_score': 90, 'category': 'destructive'},
    'access_payroll': {'display_name': 'Access Payroll System', 'risk_score': 80, 'category': 'finance'},
}

RISK_THRESHOLD = 50


def evaluate_action(tool_name: str) -> dict:
    """Evaluate whether an action is allowed based on policy rules and risk scoring."""
    if tool_name in ALLOWED_ACTIONS:
        info = ALLOWED_ACTIONS[tool_name]
        if info['risk_score'] < RISK_THRESHOLD:
            return {
                'allowed': True,
                'risk_score': info['risk_score'],
                'reason': 'Action within policy bounds',
                'category': info['category'],
            }
        else:
            return {
                'allowed': False,
                'risk_score': info['risk_score'],
                'reason': f'Action requires approval: risk score {info["risk_score"]} exceeds threshold {RISK_THRESHOLD}',
                'category': info['category'],
            }

    if tool_name in RESTRICTED_ACTIONS:
        info = RESTRICTED_ACTIONS[tool_name]
        return {
            'allowed': False,
            'risk_score': info['risk_score'],
            'reason': f'Action requires approval: risk score {info["risk_score"]} exceeds threshold {RISK_THRESHOLD}',
            'category': info['category'],
        }

    return {
        'allowed': False,
        'risk_score': 100,
        'reason': 'Unknown action not in policy',
        'category': 'unknown',
    }


def get_all_policies() -> dict:
    """Return a comprehensive view of all policies, thresholds, and action classifications."""
    allowed_list = [
        {
            'name': name,
            'display_name': info['display_name'],
            'risk_score': info['risk_score'],
            'category': info['category'],
        }
        for name, info in ALLOWED_ACTIONS.items()
    ]

    restricted_list = [
        {
            'name': name,
            'display_name': info['display_name'],
            'risk_score': info['risk_score'],
            'category': info['category'],
        }
        for name, info in RESTRICTED_ACTIONS.items()
    ]

    return {
        'allowed_actions': allowed_list,
        'restricted_actions': restricted_list,
        'risk_threshold': RISK_THRESHOLD,
        'require_approval_above': RISK_THRESHOLD,
        'auto_approve_below': 30,
    }
