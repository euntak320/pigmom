from fastapi.testclient import TestClient

from app.db import SessionLocal
from app.main import app
from app.models import Academy, Region, Review

client = TestClient(app)


def _make_academy(name: str) -> tuple[int, int]:
    """returns (region_id, academy_id)"""
    session = SessionLocal()
    sido = Region(name="서울특별시", level="sido")
    session.add(sido)
    session.flush()
    dong = Region(name="역삼동", level="dong", parent_id=sido.id)
    session.add(dong)
    session.flush()
    academy = Academy(name=name, region_id=dong.id)
    session.add(academy)
    session.commit()
    session.refresh(sido)
    session.refresh(dong)
    session.refresh(academy)
    region_id, academy_id = dong.id, academy.id
    session.close()
    return region_id, academy_id, sido.id


def _cleanup(sido_id: int, region_id: int, academy_id: int) -> None:
    session = SessionLocal()
    session.query(Review).filter(Review.academy_id == academy_id).delete(synchronize_session=False)
    session.query(Academy).filter(Academy.id == academy_id).delete(synchronize_session=False)
    session.query(Region).filter(Region.id.in_([region_id, sido_id])).delete(
        synchronize_session=False
    )
    session.commit()
    session.close()


def test_reviews_on_missing_academy_is_404() -> None:
    resp = client.get("/academies/999999999/reviews")
    assert resp.status_code == 404

    resp = client.post(
        "/academies/999999999/reviews",
        json={"author_name": "익명맘", "rating": 5, "body": "좋아요"},
    )
    assert resp.status_code == 404


def test_create_and_list_reviews_without_auth() -> None:
    region_id, academy_id, sido_id = _make_academy("테스트학원")
    try:
        created = client.post(
            f"/academies/{academy_id}/reviews",
            json={"author_name": "역삼동맘", "rating": 4.5, "body": "친절하고 좋아요"},
        )
        assert created.status_code == 200
        body = created.json()
        assert body["author_name"] == "역삼동맘"
        assert body["rating"] == 4.5

        listed = client.get(f"/academies/{academy_id}/reviews")
        assert listed.status_code == 200
        assert len(listed.json()) == 1
        assert listed.json()[0]["body"] == "친절하고 좋아요"
    finally:
        _cleanup(sido_id, region_id, academy_id)


def test_review_rating_must_be_in_half_point_increments() -> None:
    region_id, academy_id, sido_id = _make_academy("테스트학원")
    try:
        resp = client.post(
            f"/academies/{academy_id}/reviews",
            json={"author_name": "익명맘", "rating": 4.3, "body": "괜찮아요"},
        )
        assert resp.status_code == 422

        resp = client.post(
            f"/academies/{academy_id}/reviews",
            json={"author_name": "익명맘", "rating": 5.5, "body": "너무 좋아요"},
        )
        assert resp.status_code == 422
    finally:
        _cleanup(sido_id, region_id, academy_id)


def test_academy_detail_includes_average_rating() -> None:
    region_id, academy_id, sido_id = _make_academy("테스트학원")
    try:
        no_reviews = client.get(f"/academies/{academy_id}")
        assert no_reviews.json()["average_rating"] is None
        assert no_reviews.json()["review_count"] == 0

        client.post(
            f"/academies/{academy_id}/reviews",
            json={"author_name": "맘1", "rating": 4, "body": "좋아요"},
        )
        client.post(
            f"/academies/{academy_id}/reviews",
            json={"author_name": "맘2", "rating": 5, "body": "최고예요"},
        )

        with_reviews = client.get(f"/academies/{academy_id}")
        assert with_reviews.json()["average_rating"] == 4.5
        assert with_reviews.json()["review_count"] == 2

        listed = client.get("/academies", params={"region_id": region_id})
        item = next(a for a in listed.json()["items"] if a["id"] == academy_id)
        assert item["average_rating"] == 4.5
        assert item["review_count"] == 2
    finally:
        _cleanup(sido_id, region_id, academy_id)
