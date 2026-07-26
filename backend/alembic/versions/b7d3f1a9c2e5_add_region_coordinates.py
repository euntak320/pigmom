"""add region coordinates

Revision ID: b7d3f1a9c2e5
Revises: 11921b89a2ce
Create Date: 2026-07-26 22:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b7d3f1a9c2e5'
down_revision: Union[str, Sequence[str], None] = '11921b89a2ce'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('regions', sa.Column('latitude', sa.Float(), nullable=True))
    op.add_column('regions', sa.Column('longitude', sa.Float(), nullable=True))


def downgrade() -> None:
    op.drop_column('regions', 'longitude')
    op.drop_column('regions', 'latitude')
