from fastapi.testclient import TestClient

from app.db import SessionLocal
from app.main import app
from app.models import Academy, Region

client = TestClient(app)


def test_list_regions_and_academies() -> None:
    session = SessionLocal()
    try:
        sido = Region(name="서울특별시", level="sido")
        session.add(sido)
        session.flush()

        dong = Region(name="역삼동", level="dong", parent_id=sido.id)
        session.add(dong)
        session.flush()

        cheap = Academy(name="A학원", region_id=dong.id, tuition_fee=100000)
        expensive = Academy(name="B학원", region_id=dong.id, tuition_fee=500000)
        session.add_all([cheap, expensive])
        session.commit()

        try:
            regions_resp = client.get("/regions", params={"parent_id": sido.id})
            assert regions_resp.status_code == 200
            assert any(r["id"] == dong.id for r in regions_resp.json())

            academies_resp = client.get(
                "/academies", params={"region_id": dong.id, "sort_by": "tuition_fee"}
            )
            assert academies_resp.status_code == 200
            names = [a["name"] for a in academies_resp.json()]
            assert names == ["A학원", "B학원"]
        finally:
            session.delete(cheap)
            session.delete(expensive)
            session.flush()
            session.delete(dong)
            session.delete(sido)
            session.commit()
    finally:
        session.close()
