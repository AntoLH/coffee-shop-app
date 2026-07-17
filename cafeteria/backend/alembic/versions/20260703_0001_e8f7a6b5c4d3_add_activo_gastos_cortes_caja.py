"""add_activo_to_usuarios_gastos_cortes_caja

Revision ID: e8f7a6b5c4d3
Revises: d7e6f5a4b3c2
Create Date: 2026-07-03 00:01:00.000000+00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'e8f7a6b5c4d3'
down_revision: Union[str, None] = 'd7e6f5a4b3c2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # activo en Usuarios
    op.add_column('Usuarios', sa.Column('activo', sa.Boolean(), nullable=False, server_default='1'))

    # Tabla Gastos
    op.create_table(
        'Gastos',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('concepto', sa.String(200), nullable=False),
        sa.Column('categoria', sa.String(50), nullable=False),
        sa.Column('monto', sa.Numeric(10, 2), nullable=False),
        sa.Column('fecha', sa.Date(), nullable=False),
        sa.Column('observaciones', sa.String(500), nullable=True),
        sa.Column('id_usuario', sa.Integer(), sa.ForeignKey('Usuarios.id'), nullable=False),
    )
    op.create_index('ix_Gastos_fecha', 'Gastos', ['fecha'])
    op.create_index('ix_Gastos_id_usuario', 'Gastos', ['id_usuario'])

    # Tabla CortesCaja
    op.create_table(
        'CortesCaja',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('fecha_inicio', sa.Date(), nullable=False),
        sa.Column('fecha_fin', sa.Date(), nullable=False),
        sa.Column('ventas_total', sa.Numeric(12, 2), nullable=False),
        sa.Column('gastos_total', sa.Numeric(12, 2), nullable=False),
        sa.Column('ganancia', sa.Numeric(12, 2), nullable=False),
        sa.Column('pedidos_atendidos', sa.Integer(), nullable=False),
        sa.Column('efectivo', sa.Numeric(12, 2), nullable=False),
        sa.Column('tarjeta', sa.Numeric(12, 2), nullable=False),
        sa.Column('transferencia', sa.Numeric(12, 2), nullable=False),
        sa.Column('id_usuario', sa.Integer(), sa.ForeignKey('Usuarios.id'), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=False),
    )
    op.create_index('ix_CortesCaja_fecha_inicio', 'CortesCaja', ['fecha_inicio'])
    op.create_index('ix_CortesCaja_id_usuario', 'CortesCaja', ['id_usuario'])


def downgrade() -> None:
    op.drop_index('ix_CortesCaja_id_usuario', 'CortesCaja')
    op.drop_index('ix_CortesCaja_fecha_inicio', 'CortesCaja')
    op.drop_table('CortesCaja')
    op.drop_index('ix_Gastos_id_usuario', 'Gastos')
    op.drop_index('ix_Gastos_fecha', 'Gastos')
    op.drop_table('Gastos')
    op.drop_column('Usuarios', 'activo')
