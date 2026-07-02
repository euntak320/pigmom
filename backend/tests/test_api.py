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

        small = Academy(name="A학원", region_id=dong.id, capacity=10, field_name="보습")
        large = Academy(name="B학원", region_id=dong.id, capacity=100, field_name="보습")
        session.add_all([small, large])
        session.commit()

        try:
            regions_resp = client.get("/regions", params={"parent_id": sido.id})
            assert regions_resp.status_code == 200
            assert any(r["id"] == dong.id for r in regions_resp.json())

            academies_resp = client.get(
                "/academies", params={"region_id": dong.id, "sort_by": "capacity"}
            )
            assert academies_resp.status_code == 200
            body = academies_resp.json()
            assert body["total"] == 2
            names = [a["name"] for a in body["items"]]
            assert names == ["A학원", "B학원"]

            desc_resp = client.get(
                "/academies",
                params={"region_id": dong.id, "sort_by": "capacity", "order": "desc"},
            )
            assert [a["name"] for a in desc_resp.json()["items"]] == ["B학원", "A학원"]

            paged_resp = client.get(
                "/academies",
                params={"region_id": dong.id, "sort_by": "capacity", "limit": 1, "offset": 1},
            )
            paged = paged_resp.json()
            assert paged["total"] == 2
            assert [a["name"] for a in paged["items"]] == ["B학원"]

            fields_resp = client.get("/academies/fields", params={"region_id": dong.id})
            assert fields_resp.status_code == 200
            assert fields_resp.json() == ["보습"]

            detail_resp = client.get(f"/academies/{small.id}")
            assert detail_resp.status_code == 200
            assert detail_resp.json()["name"] == "A학원"

            ids_resp = client.get("/academies", params=[("ids", small.id), ("ids", large.id)])
            assert ids_resp.status_code == 200
            assert {a["id"] for a in ids_resp.json()["items"]} == {small.id, large.id}
        finally:
            session.delete(small)
            session.delete(large)
            session.flush()
            session.delete(dong)
            session.delete(sido)
            session.commit()
    finally:
        session.close()


def test_get_academy_not_found() -> None:
    resp = client.get("/academies/999999999")
    assert resp.status_code == 404
