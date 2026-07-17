"""add_activo_descripcion_categoria_to_productos

Revision ID: d7e6f5a4b3c2
Revises: c5d4e3f2a1b0
Create Date: 2026-07-02 16:00:00.000000+00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'd7e6f5a4b3c2'
down_revision: Union[str, None] = 'c5d4e3f2a1b0'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('Productos', sa.Column('descripcion', sa.String(500), nullable=True))
    op.add_column('Productos', sa.Column('categoria', sa.String(50), nullable=True))
    op.add_column('Productos', sa.Column('activo', sa.Boolean(), nullable=False, server_default='true'))


def downgrade() -> None:
    op.drop_column('Productos', 'activo')
    op.drop_column('Productos', 'categoria')
    op.drop_column('Productos', 'descripcion')
