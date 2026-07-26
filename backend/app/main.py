from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.academies import router as academies_router
from app.api.auth import router as auth_router
from app.api.comments import comments_router, posts_router as post_comments_router
from app.api.geocode import router as geocode_router
from app.api.groups import router as groups_router
from app.api.inquiries import router as inquiries_router
from app.api.posts import router as posts_router
from app.api.regions import router as regions_router
from app.api.reviews import router as reviews_router
from app.config import settings

app = FastAPI(title="academy-api")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["*"],
)
app.include_router(regions_router)
app.include_router(academies_router)
app.include_router(auth_router)
app.include_router(groups_router)
app.include_router(posts_router)
app.include_router(post_comments_router)
app.include_router(comments_router)
app.include_router(reviews_router)
app.include_router(inquiries_router)
app.include_router(geocode_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
