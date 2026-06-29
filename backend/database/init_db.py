from sqlalchemy import select

from database.engine import async_session_maker, engine
from models.base import Base

# Import all models so their tables are registered with Base.metadata
from models.user import User  # noqa: F401
from models.session import Session  # noqa: F401
from models.plan import Plan  # noqa: F401
from models.action import Action  # noqa: F401
from models.approval import Approval  # noqa: F401
from models.receipt import Receipt  # noqa: F401
from models.audit_log import AuditLog  # noqa: F401
from models.candidate import Candidate  # noqa: F401


async def init_database() -> None:
    """Create all tables and seed default data."""
    # Create all tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed default admin user if not present
    async with async_session_maker() as session:
        result = await session.execute(
            select(User).where(User.email == "admin@govguard.io")
        )
        existing_admin = result.scalars().first()

        if existing_admin is None:
            admin = User(
                name="Admin",
                email="admin@govguard.io",
                role="admin",
            )
            session.add(admin)
            await session.commit()
