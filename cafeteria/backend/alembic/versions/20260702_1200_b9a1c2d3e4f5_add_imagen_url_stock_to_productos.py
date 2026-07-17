"""add imagen_url and stock to productos

Revision ID: b9a1c2d3e4f5
Revises: 4c3bd9ef0d19
Create Date: 2026-07-02 12:00:00.000000+00:00

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = 'b9a1c2d3e4f5'
down_revision: Union[str, None] = '4c3bd9ef0d19'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('Productos', sa.Column('imagen_url', sa.String(500), nullable=True))
    op.add_column('Productos', sa.Column('stock', sa.Integer(), nullable=True))


def downgrade() -> None:
    op.drop_column('Productos', 'stock')
    op.drop_column('Productos', 'imagen_url')
