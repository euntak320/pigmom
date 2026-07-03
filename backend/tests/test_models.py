from app.db import SessionLocal
from app.models import Academy, Group, GroupMembership, Region, User


def test_user_roundtrip() -> None:
    session = SessionLocal()
    try:
        user = User(
            email="mom@example.com",
            nickname="역삼동돼지엄마",
            oauth_provider="google",
            oauth_sub="google-sub-123",
        )
        session.add(user)
        session.flush()

        fetched = session.get(User, user.id)
        assert fetched is not None
        assert fetched.nickname == "역삼동돼지엄마"
        assert fetched.oauth_provider == "google"
        assert fetched.created_at is not None
    finally:
        session.rollback()
        session.close()


def test_group_membership_roundtrip() -> None:
    session = SessionLocal()
    try:
        sido = Region(name="서울특별시", level="sido")
        session.add(sido)
        session.flush()

        dong = Region(name="역삼동", level="dong", parent_id=sido.id)
        session.add(dong)
        session.flush()

        group = Group(region_id=dong.id, name="역삼동 모임")
        session.add(group)
        session.flush()

        user = User(nickname="역삼동돼지엄마", oauth_provider="kakao", oauth_sub="kakao-sub-1")
        session.add(user)
        session.flush()

        membership = GroupMembership(group_id=group.id, user_id=user.id)
        session.add(membership)
        session.flush()

        fetched = session.get(GroupMembership, membership.id)
        assert fetched is not None
        assert fetched.group_id == group.id
        assert fetched.user_id == user.id
        assert fetched.joined_at is not None
    finally:
        session.rollback()
        session.close()


def test_region_academy_roundtrip() -> None:
    session = SessionLocal()
    try:
        sido = Region(name="서울특별시", level="sido")
        session.add(sido)
        session.flush()

        dong = Region(name="역삼동", level="dong", parent_id=sido.id)
        session.add(dong)
        session.flush()

        academy = Academy(
            name="테스트학원",
            region_id=dong.id,
            tuition_fee_raw="월 300,000원",
            capacity=50,
            instructor_count=5,
        )
        session.add(academy)
        session.flush()

        fetched = session.get(Academy, academy.id)
        assert fetched is not None
        assert fetched.region_id == dong.id
        assert fetched.tuition_fee_raw == "월 300,000원"
    finally:
        session.rollback()
        session.close()
