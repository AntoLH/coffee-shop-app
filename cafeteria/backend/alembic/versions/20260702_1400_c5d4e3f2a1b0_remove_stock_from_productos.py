"""remove_stock_from_productos

Revision ID: c5d4e3f2a1b0
Revises: b9a1c2d3e4f5
Create Date: 2026-07-02 14:00:00.000000+00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'c5d4e3f2a1b0'
down_revision: Union[str, None] = 'b9a1c2d3e4f5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_column('Productos', 'stock')


def downgrade() -> None:
    op.add_column('Productos', sa.Column('stock', sa.Integer(), nullable=True))
