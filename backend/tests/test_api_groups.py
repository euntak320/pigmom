from fastapi.testclient import TestClient

from app.auth.jwt import COOKIE_NAME, create_access_token
from app.db import SessionLocal
from app.main import app
from app.models import Group, GroupMembership, Region, User

client = TestClient(app)


def _make_user(sub: str) -> User:
    session = SessionLocal()
    user = User(nickname="그룹테스트유저", oauth_provider="google", oauth_sub=sub)
    session.add(user)
    session.commit()
    session.refresh(user)
    session.close()
    return user


def _cleanup(region_ids: list[int], user_ids: list[int]) -> None:
    session = SessionLocal()
    session.query(GroupMembership).filter(GroupMembership.user_id.in_(user_ids)).delete(
        synchronize_session=False
    )
    session.query(Group).filter(Group.region_id.in_(region_ids)).delete(synchronize_session=False)
    session.query(User).filter(User.id.in_(user_ids)).delete(synchronize_session=False)
    session.query(Region).filter(Region.id.in_(region_ids)).delete(synchronize_session=False)
    session.commit()
    session.close()


def test_join_group_requires_auth() -> None:
    client.cookies.clear()
    resp = client.post("/groups/join", json={"region_id": 1})
    assert resp.status_code == 401


def test_join_group_unknown_region_is_404() -> None:
    user = _make_user("groups-sub-1")
    try:
        client.cookies.set(COOKIE_NAME, create_access_token(user.id))
        resp = client.post("/groups/join", json={"region_id": 999999999})
        assert resp.status_code == 404
    finally:
        client.cookies.clear()
        _cleanup([], [user.id])


def test_join_group_creates_group_and_membership_idempotently() -> None:
    session = SessionLocal()
    sido = Region(name="서울특별시", level="sido")
    session.add(sido)
    session.flush()
    dong = Region(name="역삼동", level="dong", parent_id=sido.id)
    session.add(dong)
    session.commit()
    session.refresh(sido)
    session.refresh(dong)
    session.close()

    user = _make_user("groups-sub-2")
    try:
        client.cookies.set(COOKIE_NAME, create_access_token(user.id))

        first = client.post("/groups/join", json={"region_id": dong.id})
        assert first.status_code == 200
        body = first.json()
        assert body["region_id"] == dong.id
        assert body["name"] == "역삼동 모임"
        group_id = body["id"]

        second = client.post("/groups/join", json={"region_id": dong.id})
        assert second.status_code == 200
        assert second.json()["id"] == group_id

        mine = client.get("/groups/mine")
        assert mine.status_code == 200
        assert [g["id"] for g in mine.json()] == [group_id]
    finally:
        client.cookies.clear()
        _cleanup([dong.id, sido.id], [user.id])


def test_leave_group_removes_membership() -> None:
    session = SessionLocal()
    sido = Region(name="서울특별시", level="sido")
    session.add(sido)
    session.flush()
    dong = Region(name="삼성동", level="dong", parent_id=sido.id)
    session.add(dong)
    session.commit()
    session.refresh(sido)
    session.refresh(dong)
    session.close()

    user = _make_user("groups-sub-3")
    try:
        client.cookies.set(COOKIE_NAME, create_access_token(user.id))
        joined = client.post("/groups/join", json={"region_id": dong.id})
        group_id = joined.json()["id"]

        left = client.post(f"/groups/{group_id}/leave")
        assert left.status_code == 200

        mine = client.get("/groups/mine")
        assert mine.json() == []

        left_again = client.post(f"/groups/{group_id}/leave")
        assert left_again.status_code == 200
    finally:
        client.cookies.clear()
        _cleanup([dong.id, sido.id], [user.id])


def test_leave_unknown_group_is_404() -> None:
    user = _make_user("groups-sub-4")
    try:
        client.cookies.set(COOKIE_NAME, create_access_token(user.id))
        resp = client.post("/groups/999999999/leave")
        assert resp.status_code == 404
    finally:
        client.cookies.clear()
        _cleanup([], [user.id])
