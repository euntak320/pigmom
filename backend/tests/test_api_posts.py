from fastapi.testclient import TestClient

from app.auth.jwt import COOKIE_NAME, create_access_token
from app.db import SessionLocal
from app.main import app
from app.models import Comment, Group, GroupMembership, Post, Region, User

client = TestClient(app)


def _setup_group_with_member(region_name: str, sub: str) -> tuple[int, int, int]:
    """returns (region_id, group_id, user_id)"""
    session = SessionLocal()
    sido = Region(name="서울특별시", level="sido")
    session.add(sido)
    session.flush()
    dong = Region(name=region_name, level="dong", parent_id=sido.id)
    session.add(dong)
    session.flush()

    group = Group(region_id=dong.id, name=f"{region_name} 모임")
    session.add(group)
    session.flush()

    user = User(nickname="글쓰기테스트유저", oauth_provider="google", oauth_sub=sub)
    session.add(user)
    session.flush()

    session.add(GroupMembership(group_id=group.id, user_id=user.id))
    session.commit()

    region_id, group_id, user_id = dong.id, group.id, user.id
    session.close()
    return region_id, group_id, user_id


def _cleanup(region_ids: list[int], user_ids: list[int]) -> None:
    session = SessionLocal()
    regions = session.query(Region).filter(Region.id.in_(region_ids)).all()
    parent_ids = [r.parent_id for r in regions if r.parent_id is not None]

    group_ids = [g.id for g in session.query(Group).filter(Group.region_id.in_(region_ids)).all()]
    post_ids = [p.id for p in session.query(Post).filter(Post.group_id.in_(group_ids)).all()]
    session.query(Comment).filter(Comment.post_id.in_(post_ids)).delete(synchronize_session=False)
    session.query(Post).filter(Post.id.in_(post_ids)).delete(synchronize_session=False)
    session.query(GroupMembership).filter(GroupMembership.user_id.in_(user_ids)).delete(
        synchronize_session=False
    )
    session.query(Group).filter(Group.id.in_(group_ids)).delete(synchronize_session=False)
    session.query(User).filter(User.id.in_(user_ids)).delete(synchronize_session=False)
    session.query(Region).filter(Region.id.in_(region_ids)).delete(synchronize_session=False)
    session.query(Region).filter(Region.id.in_(parent_ids)).delete(synchronize_session=False)
    session.commit()
    session.close()


def test_create_post_requires_group_membership() -> None:
    region_id, group_id, user_id = _setup_group_with_member("역삼동", "posts-sub-1")
    other_session = SessionLocal()
    outsider = User(nickname="외부인", oauth_provider="google", oauth_sub="posts-sub-1-outsider")
    other_session.add(outsider)
    other_session.commit()
    outsider_id = outsider.id
    other_session.close()

    try:
        client.cookies.set(COOKIE_NAME, create_access_token(outsider_id))
        resp = client.post("/posts", json={"group_id": group_id, "title": "제목", "body": "본문"})
        assert resp.status_code == 403
    finally:
        client.cookies.clear()
        _cleanup([region_id], [user_id, outsider_id])


def test_create_list_get_update_delete_post_flow() -> None:
    region_id, group_id, user_id = _setup_group_with_member("삼성동", "posts-sub-2")
    try:
        client.cookies.set(COOKIE_NAME, create_access_token(user_id))

        created = client.post(
            "/posts", json={"group_id": group_id, "title": "영어학원 정보", "body": "공유합니다"}
        )
        assert created.status_code == 200
        post = created.json()
        assert post["title"] == "영어학원 정보"
        post_id = post["id"]

        listed = client.get("/posts", params={"group_id": group_id})
        assert listed.status_code == 200
        assert listed.json()["total"] == 1
        assert listed.json()["items"][0]["id"] == post_id

        fetched = client.get(f"/posts/{post_id}")
        assert fetched.status_code == 200
        assert fetched.json()["body"] == "공유합니다"

        updated = client.patch(f"/posts/{post_id}", json={"title": "수정된 제목"})
        assert updated.status_code == 200
        assert updated.json()["title"] == "수정된 제목"

        deleted = client.delete(f"/posts/{post_id}")
        assert deleted.status_code == 200

        after_delete = client.get(f"/posts/{post_id}")
        assert after_delete.status_code == 404
    finally:
        client.cookies.clear()
        _cleanup([region_id], [user_id])


def test_update_post_forbidden_for_non_author() -> None:
    region_id, group_id, user_id = _setup_group_with_member("논현동", "posts-sub-3")
    other_session = SessionLocal()
    other_user = User(nickname="다른사람", oauth_provider="google", oauth_sub="posts-sub-3-other")
    other_session.add(other_user)
    other_session.commit()
    other_user_id = other_user.id
    other_session.close()

    try:
        client.cookies.set(COOKIE_NAME, create_access_token(user_id))
        created = client.post(
            "/posts", json={"group_id": group_id, "title": "제목", "body": "본문"}
        )
        post_id = created.json()["id"]

        client.cookies.set(COOKIE_NAME, create_access_token(other_user_id))
        resp = client.patch(f"/posts/{post_id}", json={"title": "해킹시도"})
        assert resp.status_code == 403

        resp = client.delete(f"/posts/{post_id}")
        assert resp.status_code == 403
    finally:
        client.cookies.clear()
        _cleanup([region_id], [user_id, other_user_id])


def test_get_missing_post_is_404() -> None:
    resp = client.get("/posts/999999999")
    assert resp.status_code == 404
