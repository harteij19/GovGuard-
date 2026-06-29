from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database.init_db import init_database
from config.settings import get_settings
from api import agents, approvals, audit, dashboard, policies, settings as settings_api, candidates
from middleware.logging import LoggingMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_database()
    yield

settings = get_settings()
app = FastAPI(title='GovGuard API', version='1.0.0', lifespan=lifespan)

app.add_middleware(LoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(agents.router)
app.include_router(candidates.router)
app.include_router(approvals.router)
app.include_router(audit.router)
app.include_router(dashboard.router)
app.include_router(policies.router)
app.include_router(settings_api.router)

@app.get('/api/health')
async def health_check():
    return {'status': 'healthy', 'app': 'GovGuard', 'version': '1.0.0'}
