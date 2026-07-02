from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.academies import router as academies_router
from app.api.regions import router as regions_router
from app.config import settings

app = FastAPI(title="academy-api")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET"],
    allow_headers=["*"],
)
app.include_router(regions_router)
app.include_router(academies_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
