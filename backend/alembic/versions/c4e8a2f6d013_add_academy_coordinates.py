"""add academy coordinates

Revision ID: c4e8a2f6d013
Revises: b7d3f1a9c2e5
Create Date: 2026-07-26 22:20:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c4e8a2f6d013'
down_revision: Union[str, Sequence[str], None] = 'b7d3f1a9c2e5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('academies', sa.Column('latitude', sa.Float(), nullable=True))
    op.add_column('academies', sa.Column('longitude', sa.Float(), nullable=True))


def downgrade() -> None:
    op.drop_column('academies', 'longitude')
    op.drop_column('academies', 'latitude')
