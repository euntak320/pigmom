from fastapi import FastAPI

from app.api.academies import router as academies_router
from app.api.regions import router as regions_router

app = FastAPI(title="academy-api")
app.include_router(regions_router)
app.include_router(academies_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
